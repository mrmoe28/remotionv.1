import React from "react";
import { interpolate, spring, useVideoConfig } from "remotion";
import type { CanvasElement } from "../../types";

interface Props {
  element: CanvasElement;
  sceneFrame: number;
}

export const ShapeElement: React.FC<Props> = ({ element, sceneFrame }) => {
  const { fps } = useVideoConfig();
  const props = element.fabricJSON;
  const w = (props.width ?? 100) * (props.scaleX ?? 1);
  const h = (props.height ?? 100) * (props.scaleY ?? 1);

  let opacity = props.opacity ?? 1;
  let transform = `rotate(${props.angle ?? 0}deg)`;

  if (element.animations.length > 0) {
    const anim = element.animations[0];
    if (anim.type === "fadeIn") {
      opacity *= interpolate(
        sceneFrame,
        [anim.delay, anim.delay + anim.duration],
        [0, 1],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
      );
    } else if (anim.type === "scaleIn") {
      const s = spring({
        frame: Math.max(0, sceneFrame - anim.delay),
        fps,
        config: { damping: 12, stiffness: 80 },
      });
      transform += ` scale(${s})`;
    }
  }

  const type = props.type || element.name?.toLowerCase() || "rect";
  const isCircular = type === "circle" || type === "ellipse";
  const borderRadius = isCircular ? "50%" : (props.rx ?? 0);

  return (
    <div
      style={{
        position: "absolute",
        left: props.left ?? 0,
        top: props.top ?? 0,
        width:
          type === "circle"
            ? (props.radius ?? 50) * 2 * (props.scaleX ?? 1)
            : w,
        height:
          type === "circle"
            ? (props.radius ?? 50) * 2 * (props.scaleY ?? 1)
            : h,
        backgroundColor: props.fill ?? "#f59e0b",
        border: props.stroke
          ? `${props.strokeWidth ?? 1}px solid ${props.stroke}`
          : "none",
        borderRadius,
        opacity,
        transform,
        transformOrigin: "left top",
      }}
    />
  );
};
