import { Composition } from "remotion";
import { DURACAO, FPS, Video } from "./Video";

export const Root = () => <Composition id="VoVideogame" component={Video} durationInFrames={DURACAO * FPS} fps={FPS} width={1080} height={1920} />;
