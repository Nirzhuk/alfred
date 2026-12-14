import { useEffect, useId, useRef } from "react";
import {
  BaseEdge,
  EdgeLabelRenderer,
  getBezierPath,
  useStore,
  type ConnectionLineComponentProps,
  type EdgeProps,
} from "@xyflow/react";
import { nodeAccentColor } from "../../node-colors";
import { useWorkflowStore } from "../../store";
import { useCanvasEffectsStore } from "../../../settings/canvas-effects";
import {
  edgeConditionSummary,
  parseEdgeCondition,
  type WorkflowEdgeData,
} from "../../types";
import "./gradient-edge.css";

type CanvasEdgeData = WorkflowEdgeData & {
  /** Opens the condition editor. The chip is hoverable for its tooltip, so it
   * must keep the edge's click affordance. */
  onOpenCondition?: (edgeId: string) => void;
};

type GradientProps = {
  id: string;
  sourceX: number;
  sourceY: number;
  targetX: number;
  targetY: number;
  sourceColor: string;
  targetColor: string;
};

function ConnectionGradient({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourceColor,
  targetColor,
}: GradientProps) {
  return (
    <defs>
      <linearGradient
        id={id}
        gradientUnits="userSpaceOnUse"
        x1={sourceX}
        y1={sourceY}
        x2={sourceX === targetX && sourceY === targetY ? targetX + 0.01 : targetX}
        y2={targetY}
      >
        <stop offset="0%" stopColor={sourceColor} />
        <stop offset="100%" stopColor={targetColor} />
      </linearGradient>
    </defs>
  );
}

/** One dot that runs down the edge when its target step starts. */
function EdgePulse({ path }: { path: string }) {
  const motion = useRef<SVGAnimateMotionElement>(null);
  const fade = useRef<SVGAnimateElement>(null);
  useEffect(() => {
    // Inserted SMIL with a fixed begin would count from page load and be over.
    motion.current?.beginElement();
    fade.current?.beginElement();
  }, []);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return null;
  return (
    <circle className="edge-pulse" r={4} opacity={0}>
      <animateMotion
        ref={motion}
        begin="indefinite"
        dur="700ms"
        fill="freeze"
        path={path}
        keyPoints="0;1"
        keyTimes="0;1"
        calcMode="spline"
        keySplines="0.22 1 0.36 1"
      />
      <animate
        ref={fade}
        attributeName="opacity"
        begin="indefinite"
        dur="700ms"
        fill="freeze"
        values="1;1;0"
        keyTimes="0;0.8;1"
      />
    </circle>
  );
}

export function GradientEdge({
  id,
  source,
  target,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style,
  markerStart,
  markerEnd,
  interactionWidth,
  label,
  labelStyle,
  labelShowBg,
  labelBgStyle,
  labelBgPadding,
  labelBgBorderRadius,
  data,
}: EdgeProps) {
  const gradientId = `edge-gradient-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const sourceType = useStore((state) => state.nodeLookup.get(source)?.type);
  const targetType = useStore((state) => state.nodeLookup.get(target)?.type);
  // A connection whose target was skipped did not fire on this run. The muted
  // treatment is paired with the dash pattern and the chip text so the state is
  // never carried by color alone.
  const targetSkipped = useWorkflowStore(
    (state) => state.stepStatuses[target] === "skipped",
  );
  const pulse = useWorkflowStore(
    (state) =>
      state.activeRun?.status === "running" &&
      state.stepStatuses[target] === "running",
  );
  const pulseOn = useCanvasEffectsStore((s) => s.effects.edgePulse);
  const edgeData = data as CanvasEdgeData | undefined;
  const condition = parseEdgeCondition(edgeData?.condition);
  const [path, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });
  const summary = condition ? edgeConditionSummary(condition) : null;
  const chipLabel = summary
    ? targetSkipped
      ? `did not fire — ${summary}`
      : summary
    : null;

  return (
    <>
      <ConnectionGradient
        id={gradientId}
        sourceX={sourceX}
        sourceY={sourceY}
        targetX={targetX}
        targetY={targetY}
        sourceColor={nodeAccentColor(sourceType)}
        targetColor={nodeAccentColor(targetType)}
      />
      <BaseEdge
        id={id}
        path={path}
        className={
          [
            condition ? "edge-conditional" : null,
            targetSkipped ? "edge-not-fired" : null,
          ]
            .filter(Boolean)
            .join(" ") || undefined
        }
        style={{ ...style, stroke: `url(#${gradientId})` }}
        markerStart={markerStart}
        markerEnd={markerEnd}
        interactionWidth={interactionWidth}
        label={label}
        labelX={labelX}
        labelY={labelY}
        labelStyle={labelStyle}
        labelShowBg={labelShowBg}
        labelBgStyle={labelBgStyle}
        labelBgPadding={labelBgPadding}
        labelBgBorderRadius={labelBgBorderRadius}
      />
      {pulse && pulseOn ? <EdgePulse path={path} /> : null}
      {chipLabel ? (
        <EdgeLabelRenderer>
          <span
            className={`edge-condition-chip${targetSkipped ? " is-not-fired" : ""}`}
            style={{
              // geometry: anchors the chip on the bezier midpoint React Flow
              // computed above, in canvas coordinates.
              transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
            }}
            // A long condition truncates at the chip's max width; the title
            // reveals the full label on hover.
            title={chipLabel}
            onClick={(event) => {
              event.stopPropagation();
              edgeData?.onOpenCondition?.(id);
            }}
          >
            {chipLabel}
          </span>
        </EdgeLabelRenderer>
      ) : null}
    </>
  );
}

export function GradientConnectionLine({
  fromX,
  fromY,
  toX,
  toY,
  fromPosition,
  toPosition,
  fromNode,
  toNode,
  connectionLineStyle,
}: ConnectionLineComponentProps) {
  const gradientId = `connection-gradient-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const fromColor = nodeAccentColor(fromNode.type);
  const [path] = getBezierPath({
    sourceX: fromX,
    sourceY: fromY,
    sourcePosition: fromPosition,
    targetX: toX,
    targetY: toY,
    targetPosition: toPosition,
  });

  return (
    <>
      <ConnectionGradient
        id={gradientId}
        sourceX={fromX}
        sourceY={fromY}
        targetX={toX}
        targetY={toY}
        sourceColor={fromColor}
        targetColor={toNode ? nodeAccentColor(toNode.type) : fromColor}
      />
      <path
        d={path}
        fill="none"
        className="react-flow__connection-path"
        style={{ ...connectionLineStyle, stroke: `url(#${gradientId})` }}
      />
    </>
  );
}
