import { Composition, Still } from "remotion";
import { Story } from "./Story";
import { Cover } from "./Cover";
import T from "./timing.json";
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Story" component={Story} durationInFrames={Math.round(T.total * 30)} fps={30} width={1080} height={1920} />
    <Still id="Cover" component={Cover} width={1080} height={1920} />
  </>
);
