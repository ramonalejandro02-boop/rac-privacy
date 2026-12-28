import { Composition } from "remotion";
import { Reel } from "./Reel";
import { COVER, TOTAL_VOICE } from "./lib";

export const RemotionRoot: React.FC = () => (
  <Composition id="Reel" component={Reel} durationInFrames={Math.ceil((COVER + TOTAL_VOICE) * 30)} fps={30} width={1080} height={1920} />
);
