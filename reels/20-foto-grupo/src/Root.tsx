import React from "react";
import { Composition } from "remotion";
import { Reel } from "./Reel";
import { FPS, VO, W, H } from "./lib";

export const RemotionRoot: React.FC = () => (
  <Composition id="Reel" component={Reel} durationInFrames={Math.ceil(VO.duration * FPS)} fps={FPS} width={W} height={H} />
);
