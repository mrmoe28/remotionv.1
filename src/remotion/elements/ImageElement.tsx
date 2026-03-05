import React from "react";
import { Img, interpolate, spring, useVideoConfig } from "remotion";
import type { CanvasElement } from "../../types";

interface Props {
  element: CanvasElement;
  sceneFrame: number;
}

export const ImageElement: React.FC<Props> = ({ element, sceneFrame }) => {
  const { fps } = useVideoConfig();
  const props = element.fabricJSON;
  const w = (props.width ?? 200) * (props.scaleX ?? 1);
  const h = (props.height ?? 200) * (props.scaleY ?? 1);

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

  return (
    <div
      style={{
        position: "absolute",
        left: props.left ?? 0,
        top: props.top ?? 0,
        width: w,
        height: h,
        opacity,
        transform,
        transformOrigin: "left top",
        overflow: "hidden",
      }}
    >
      <Img
        src={props.src}
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
      />
    </div>
  );
};
