import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { AgentSettings } from "./node-settings-modal";
import type { ProviderModels } from "../../models";

const codexCatalog: ProviderModels = {
  provider: "codex",
  harness: "cli",
  defaultModel: "default",
  allowCustom: true,
  models: [
    {
      id: "default",
      label: "CLI default",
      description: "Model configured in the CLI",
      reasoningEfforts: [
        { id: "low", label: "Low", description: "Fast" },
        { id: "medium", label: "Medium", description: "Balanced" },
        { id: "xhigh", label: "Extra high", description: "Deep" },
      ],
    },
    {
      id: "gpt-6.1-terra",
      label: "GPT-6.1 Terra",
      description: "",
      reasoningEfforts: [
        { id: "low", label: "Low", description: "Fast" },
        { id: "medium", label: "Medium", description: "Balanced" },
        { id: "xhigh", label: "Extra high", description: "Deep" },
      ],
      defaultReasoningEffort: "medium",
    },
  ],
  requiresAccount: false,
  supportsOAuth: false,
  supportsApiKey: false,
  supportsUsage: false,
  accountConnected: false,
  nativeRuntimeAvailable: false,
};

function render(
  overrides: {
    provider?: "codex" | "claude_code";
    harness?: "cli" | "alfred";
    model?: string;
    reasoningEffort?: string | null;
    catalog?: ProviderModels;
  } = {},
) {
  const provider = overrides.provider ?? "codex";
  const harness = overrides.harness ?? "cli";
  return renderToStaticMarkup(
    <AgentSettings
      provider={provider}
      harness={harness}
      accountRef={null}
      model={overrides.model ?? "gpt-6.1-terra"}
      fallbackModel={null}
      reasoningEffort={
        overrides.reasoningEffort === undefined
          ? null
          : overrides.reasoningEffort
      }
      skillNames={[]}
      skills={[]}
      providerModels={[
        { ...(overrides.catalog ?? codexCatalog), provider, harness },
      ]}
      capabilityManifest={null}
      onUpdate={() => {}}
      onRefreshModels={() => {}}
    />,
  );
}

describe("Codex reasoning effort control", () => {
  test("offers the catalog's levels beside the model", () => {
    const markup = render();
    expect(markup).toContain('aria-label="Select reasoning effort"');
    expect(markup).toContain("Default (Medium)");
    expect(markup).toContain(">Extra high<");
    expect(markup).toContain('title="Deep"');
    expect(markup).toContain("Codex default for this model is Medium.");
  });

  test("marks a saved level the selected model no longer accepts", () => {
    const markup = render({ reasoningEffort: "ultra" });
    expect(markup).toContain(">ultra (unsupported)<");
  });

  test("hides the control for other providers and for the Alfred harness", () => {
    expect(render({ provider: "claude_code" })).not.toContain(
      'aria-label="Select reasoning effort"',
    );
    expect(render({ harness: "alfred" })).not.toContain(
      'aria-label="Select reasoning effort"',
    );
  });

  test("hides the control when the catalog exposes no levels", () => {
    const catalog = {
      ...codexCatalog,
      models: [{ id: "gpt-6.1-terra", label: "GPT-6.1 Terra", description: "" }],
    };
    expect(render({ catalog })).not.toContain(
      'aria-label="Select reasoning effort"',
    );
  });
});
