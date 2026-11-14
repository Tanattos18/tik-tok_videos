import { Composition } from "remotion";
import { TurbinaAviao, DURACAO } from "./Composition";

export const RemotionRoot: React.FC = () => <Composition id="TurbinaAviao" component={TurbinaAviao} durationInFrames={Math.round(DURACAO * 30)} fps={30} width={1080} height={1920} />;
