import React from "react";
import { Composition, getInputProps } from "remotion";
import { DynamicComposition } from "./DynamicComposition";
import type { ProjectData } from "../types";

const emptyProject: ProjectData = {
  id: "",
  name: "",
  width: 1080,
  height: 1920,
  fps: 30,
  scenes: [],
  backgroundMusic: null,
};

export const RemotionRoot: React.FC = () => {
  const inputProps = getInputProps() as
    | { projectData: ProjectData }
    | Record<string, never>;
  const projectData = (inputProps as { projectData?: ProjectData }).projectData;

  const totalDuration = projectData
    ? projectData.scenes.reduce(
        (sum: number, s) => sum + s.durationInFrames,
        0
      )
    : 300;

  return (
    <Composition
      id="DynamicReel"
      component={DynamicComposition as any}
      durationInFrames={totalDuration}
      fps={projectData?.fps ?? 30}
      width={projectData?.width ?? 1080}
      height={projectData?.height ?? 1920}
      defaultProps={{
        projectData: projectData || emptyProject,
      }}
    />
  );
};
