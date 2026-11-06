import { Composition } from "remotion";
import { CambioPorDentro, DURACAO } from "./Composition";

export const RemotionRoot: React.FC = () => <Composition id="CambioPorDentro" component={CambioPorDentro} durationInFrames={Math.round(DURACAO * 30)} fps={30} width={1080} height={1920} />;
