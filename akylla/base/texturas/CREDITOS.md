# Texturas da base (créditos e licenças)

| Arquivo | O que é | Autor | Licença | Link |
| --- | --- | --- | --- | --- |
| `kloofendal_overcast_puresky_2k.hdr` | Céu nublado 360° (HDRI 2K, 4,3 MB): luz ambiente e reflexos, e fundo de cena de ventania | Greg Zaal (Poly Haven) | CC0 | https://polyhaven.com/a/kloofendal_overcast_puresky |
| `waternormals.jpg` | Mapa de normais das ondas usado pelo `Water.js` | three.js (textura de exemplo, r170) | MIT | https://github.com/mrdoob/three.js/blob/r170/examples/textures/waternormals.jpg |

Os arquivos entram no vídeo por `import` no código (`base/ceu.ts`, `base/agua.ts`), não pela pasta `public/` de cada vídeo:
assim o Akylla e o Tamanho usam a mesma cópia. O `.hdr` precisa da regra `asset/resource` no `remotion.config.ts` de cada projeto.
