import React from "react";
import { COR } from "./paleta";

// Gradientes compartilhados: inclua <Defs/> uma vez em cada <svg> que usar os ids "url(#...)".
export const Defs: React.FC = () => (
  <defs>
    <radialGradient id="brilhoAmbar">
      <stop offset="0" stopColor={COR.luz} stopOpacity={0.9} />
      <stop offset="0.25" stopColor={COR.ambar} stopOpacity={0.45} />
      <stop offset="1" stopColor={COR.ambar} stopOpacity={0} />
    </radialGradient>
    <radialGradient id="brilhoFrio">
      <stop offset="0" stopColor="#dfe9ff" stopOpacity={0.8} />
      <stop offset="0.3" stopColor="#7d9cd1" stopOpacity={0.3} />
      <stop offset="1" stopColor="#7d9cd1" stopOpacity={0} />
    </radialGradient>
    <radialGradient id="brilhoLua">
      <stop offset="0.2" stopColor={COR.lua} stopOpacity={0.35} />
      <stop offset="1" stopColor={COR.azulClaro} stopOpacity={0} />
    </radialGradient>
    <radialGradient id="nevoa">
      <stop offset="0" stopColor="#9aa6ba" stopOpacity={0.22} />
      <stop offset="1" stopColor="#9aa6ba" stopOpacity={0} />
    </radialGradient>
    <linearGradient id="feixe" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor={COR.luz} stopOpacity={0.55} />
      <stop offset="1" stopColor={COR.luz} stopOpacity={0} />
    </linearGradient>
    <linearGradient id="vidroLampiao" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#fff1cf" />
      <stop offset="1" stopColor={COR.ambar} />
    </linearGradient>
    <linearGradient id="sumirEmbaixo" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0.55" stopColor="#fff" />
      <stop offset="1" stopColor="#000" />
    </linearGradient>
    <mask id="mascaraSumir" maskContentUnits="objectBoundingBox">
      <rect width="1" height="1" fill="url(#sumirEmbaixo)" />
    </mask>
    <filter id="grao" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={7} />
      <feColorMatrix type="saturate" values="0" />
    </filter>
  </defs>
);
