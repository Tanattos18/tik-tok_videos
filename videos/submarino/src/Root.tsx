import { Composition } from "remotion";
import { SubmarinoPorDentro, DURACAO } from "./Composition";

export const RemotionRoot: React.FC = () => <Composition id="SubmarinoPorDentro" component={SubmarinoPorDentro} durationInFrames={Math.round(DURACAO * 30)} fps={30} width={1080} height={1920} />;
