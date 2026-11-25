import { useEffect, useState } from "react";
import * as THREE from "three";
import { continueRender, delayRender } from "remotion";
import { carregarHdri, HDR_NUBLADO } from "./ceu";
import { NORMAIS_AGUA } from "./agua";

// Carrega as texturas da base antes do primeiro quadro (Remotion). IMPORTANTE: monte o <ThreeCanvas> só depois que
// useTexturas devolver as texturas ({tx && <ThreeCanvas>...}). Se o canvas nascer antes, o primeiro desenho sai sem a
// cena 3D e o Remotion fotografa um quadro vazio (só a tela 2D) — erro visto na demo Tacoma v2.
export type Texturas = { hdr?: THREE.DataTexture; normaisAgua?: THREE.Texture };
export const useTexturas = (o: { hdr?: string | true; agua?: boolean } = { hdr: true }) => {
  const [tx, setTx] = useState<Texturas | null>(null);
  const [espera] = useState(() => delayRender("texturas da base"));
  useEffect(() => {
    const urlHdr = o.hdr === true ? HDR_NUBLADO : o.hdr;
    Promise.all([
      urlHdr ? carregarHdri(urlHdr) : Promise.resolve(undefined),
      o.agua ? new THREE.TextureLoader().loadAsync(NORMAIS_AGUA) : Promise.resolve(undefined),
    ]).then(([hdr, normaisAgua]) => setTx({ hdr, normaisAgua }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // libera o quadro só depois que o estado já tem as texturas (o canvas monta no mesmo commit)
  useEffect(() => { if (tx) continueRender(espera); }, [tx, espera]);
  return tx;
};
