import { Composition } from "remotion";
import { GeladeiraPorDentro, DURACAO } from "./Composition";

export const RemotionRoot: React.FC = () => <Composition id="GeladeiraPorDentro" component={GeladeiraPorDentro} durationInFrames={Math.round(DURACAO * 30)} fps={30} width={1080} height={1920} />;
