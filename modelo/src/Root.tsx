import { Composition } from "remotion";
import { MotorPorDentro, DURACAO } from "./Composition";

export const RemotionRoot: React.FC = () => <Composition id="MotorPorDentro" component={MotorPorDentro} durationInFrames={Math.round(DURACAO * 30)} fps={30} width={1080} height={1920} />;
