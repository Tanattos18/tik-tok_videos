import { Composition } from "remotion";
import { CoracaoPorDentro, DURACAO } from "./Composition";

export const RemotionRoot: React.FC = () => <Composition id="CoracaoPorDentro" component={CoracaoPorDentro} durationInFrames={Math.round(DURACAO * 30)} fps={30} width={1080} height={1920} />;
