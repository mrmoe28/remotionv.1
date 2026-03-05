import React from "react";
import { Composition } from "remotion";
import { EkoLaunchReel } from "./EkoLaunchReel";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="EkoLaunchReel"
      component={EkoLaunchReel}
      durationInFrames={450}
      fps={30}
      width={1080}
      height={1920}
    />
  );
};
