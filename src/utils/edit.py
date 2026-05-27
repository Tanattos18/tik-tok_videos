import os

from moviepy.editor import (
    AudioFileClip,
    CompositeVideoClip,
    ImageClip,
    VideoFileClip
)

from ..config import OUTPUT_DIR
from ..exceptions import PipelineError


def merge_assets(
    image_path: str,
    audio_path: str,
    clip_path: str,
    duration: int
) -> str:
    os.makedirs(OUTPUT_DIR, exist_ok=True)
    output_path = os.path.join(OUTPUT_DIR, "final.mp4")

    try:
        image = ImageClip(image_path).set_duration(duration)
        clip = VideoFileClip(clip_path).set_duration(duration)
        audio = AudioFileClip(audio_path).set_duration(duration)

        image = image.set_audio(audio)
        final = CompositeVideoClip([clip, image.resize(0.8)])

        final.write_videofile(
            output_path,
            fps=30,
            codec="libx264",
            audio_codec="aac",
            threads=4,
            logger=None
        )

        for clip_obj in [image, clip, audio, final]:
            clip_obj.close()

        return output_path

    except Exception as exc:
        raise PipelineError(
            f"Erro ao editar vídeo: {exc}"
        ) from exc
