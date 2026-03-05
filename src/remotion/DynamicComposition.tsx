import React from "react";
import { AbsoluteFill, useCurrentFrame, Audio } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { wipe } from "@remotion/transitions/wipe";
import type { ProjectData, Scene } from "../types";
import { TextElement } from "./elements/TextElement";
import { ShapeElement } from "./elements/ShapeElement";
import { ImageElement } from "./elements/ImageElement";

interface Props {
  projectData: ProjectData;
}

const SceneRenderer: React.FC<{ scene: Scene }> = ({ scene }) => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ backgroundColor: scene.background }}>
      {scene.elements.map((element) => {
        if (!element.visible) return null;
        switch (element.type) {
          case "text":
            return (
              <TextElement
                key={element.id}
                element={element}
                sceneFrame={frame}
              />
            );
          case "shape":
            return (
              <ShapeElement
                key={element.id}
                element={element}
                sceneFrame={frame}
              />
            );
          case "image":
            return (
              <ImageElement
                key={element.id}
                element={element}
                sceneFrame={frame}
              />
            );
          default:
            return null;
        }
      })}
      {scene.audio.map((audio) => (
        <Audio
          key={audio.id}
          src={audio.src}
          volume={audio.volume}
          startFrom={audio.offset}
          loop={audio.loop}
        />
      ))}
    </AbsoluteFill>
  );
};

function getTransitionPresentation(type: string): any {
  switch (type) {
    case "fade":
      return fade();
    case "slide":
      return slide({ direction: "from-left" });
    case "wipe":
      return wipe({ direction: "from-left" });
    default:
      return fade();
  }
}

export const DynamicComposition: React.FC<Props> = ({ projectData }) => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#1a1a2e" }}>
      <TransitionSeries>
        {projectData.scenes.map((scene, index) => (
          <React.Fragment key={scene.id}>
            {index > 0 && scene.transition !== "none" && (
              <TransitionSeries.Transition
                presentation={getTransitionPresentation(scene.transition)}
                timing={linearTiming({
                  durationInFrames: scene.transitionDuration,
                })}
              />
            )}
            <TransitionSeries.Sequence
              durationInFrames={scene.durationInFrames}
            >
              <SceneRenderer scene={scene} />
            </TransitionSeries.Sequence>
          </React.Fragment>
        ))}
      </TransitionSeries>
      {projectData.backgroundMusic && (
        <Audio
          src={projectData.backgroundMusic.src}
          volume={projectData.backgroundMusic.volume}
          loop={projectData.backgroundMusic.loop}
        />
      )}
    </AbsoluteFill>
  );
};
