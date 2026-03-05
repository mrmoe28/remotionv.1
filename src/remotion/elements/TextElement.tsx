import React from "react";
import { useVideoConfig, interpolate, spring } from "remotion";
import type { CanvasElement } from "../../types";

interface Props {
  element: CanvasElement;
  sceneFrame: number;
}

export const TextElement: React.FC<Props> = ({ element, sceneFrame }) => {
  const { fps } = useVideoConfig();
  const props = element.fabricJSON;

  let opacity = props.opacity ?? 1;
  let transform = "";

  if (element.animations.length > 0) {
    const anim = element.animations[0];
    const animStart = anim.delay;
    const animEnd = anim.delay + anim.duration;

    if (anim.type === "fadeIn") {
      opacity *= interpolate(sceneFrame, [animStart, animEnd], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
    } else if (anim.type === "slideIn") {
      const x = interpolate(sceneFrame, [animStart, animEnd], [-200, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      transform += ` translateX(${x}px)`;
    } else if (anim.type === "scaleIn") {
      const s = spring({
        frame: Math.max(0, sceneFrame - animStart),
        fps,
        config: { damping: 12, stiffness: 80 },
      });
      transform += ` scale(${s})`;
    }
  }

  return (
    <div
      style={{
        position: "absolute",
        left: props.left ?? 0,
        top: props.top ?? 0,
        width: (props.width ?? 200) * (props.scaleX ?? 1),
        fontSize: props.fontSize ?? 48,
        fontFamily: props.fontFamily ?? "system-ui",
        fontWeight: props.fontWeight ?? "normal",
        fontStyle: props.fontStyle ?? "normal",
        color: props.fill ?? "#ffffff",
        textAlign: props.textAlign ?? "left",
        letterSpacing: props.charSpacing
          ? props.charSpacing / 1000 + "em"
          : undefined,
        lineHeight: props.lineHeight ?? 1.2,
        opacity,
        transform: `rotate(${props.angle ?? 0}deg)${transform}`,
        transformOrigin: "left top",
        textDecoration: props.underline ? "underline" : "none",
        whiteSpace: "pre-wrap",
        wordBreak: "break-word",
      }}
    >
      {props.text}
    </div>
  );
};
