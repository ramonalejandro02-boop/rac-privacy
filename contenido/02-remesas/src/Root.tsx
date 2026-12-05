import {Composition} from 'remotion';
import {Remesas} from './Remesas';
export const RemotionRoot = () => (
  <Composition id="Remesas" component={Remesas} durationInFrames={32 * 30} fps={30} width={1080} height={1920} />
);
