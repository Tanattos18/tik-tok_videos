import React from "react";
import { AbsoluteFill, Composition, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import transcript from "../public/transcript.json";
import { volumeTrilha } from "../../../../akylla/base/ritmo";
import { Pessoa } from "./gente";
import { Aviao, Ceu, Chip, Clipe, Interrogacao, JanelaPerto, LinhasForca, Lupa, Manometro, Nuvem, TINTA, liso, mola } from "./arte";
import { BALOO } from "./fonte";

// PILOTO do formato "Por que?" (13/12/2026, modelo dos próximos: copie esta pasta).
// Referência estudada: Shorts de curiosidade com bonecos 2D de cabeça grande (pergunta estranha → história com gente →
// o mecanismo → ligação com hoje). Aprender o ritmo; nunca copiar personagens, desenho ou texto.
// Na tela: frase da narração pequena no topo + UMA palavra grande no centro; corte com coisa nova a cada ~2 s.
// Fatos: canais/porque/videos/janela-aviao-redonda/fontes.md (FAA, Science Museum, Smithsonian).

type Palavra = { text: string; start: number; end: number };
const PALAVRAS = transcript as Palavra[];
const FPS = 30;
export const DURACAO = Math.ceil((PALAVRAS[PALAVRAS.length - 1].end + 0.6) * FPS) / FPS;

const FRASES: [number, string][] = [
  [0.2, "Por que a janela do avião é redonda?"],
  [2.5, "Em 1952 nasceu o Comet, o primeiro jato de passageiros do mundo"],
  [7.2, "Rápido, moderno, e com janelas grandes e quadradas"],
  [10.8, "Até que, em 1954, dois Comets se partiram no ar"],
  [15.3, "Ninguém sabia o porquê"],
  [17.0, "Então os engenheiros colocaram um Comet inteiro num tanque de água"],
  [20.5, "Encheram e esvaziaram a cabine milhares de vezes, como se fossem voos"],
  [24.7, "Até que o metal rasgou"],
  [26.5, "E nos destroços, a rachadura começava no canto de uma janela quadrada"],
  [30.6, "A cada voo, a cabine incha como um balão"],
  [33.2, "Na curva, essa força se espalha"],
  [35.6, "No canto, ela se concentra num ponto só"],
  [38.3, "E o metal cansa, como um clipe dobrado até quebrar"],
  [41.4, "Desde então, janela de avião tem cantos arredondados"],
  [44.9, "Até a porta tem"],
  [46.4, "Comenta JANELA se você sempre briga por esse lugar"],
];
// Início de cada cena (corte). Blocos: gancho | história 1952-54 | investigação | o porquê | hoje | fecho
export const CENAS = [0, 2.5, 4.6, 7.2, 9.0, 10.8, 13.3, 15.3, 17.0, 18.8, 20.5, 22.6, 24.7, 26.5, 28.4, 30.6, 33.2, 35.6, 38.3, 39.9, 41.4, 43.2, 44.9, 46.4];
const BLOCO = new Set([5, 8, 15, 20, 23]); // troca de bloco: "chicote" curto
const cenaEm = (t: number) => { let k = 0; while (k + 1 < CENAS.length && CENAS[k + 1] <= t) k++; return k; };
const DESTAQUE = new Set(["REDONDA", "COMET", "QUADRADAS", "PARTIRAM", "TANQUE", "RASGOU", "CANTO", "BALÃO", "ESPALHA", "PONTO", "QUEBRAR", "ARREDONDADOS", "PORTA", "JANELA", "EM 1952", "EM 1954"]);

const pulo = (t: number, f: number, fase = 0) => Math.max(0, Math.sin(t * f + fase));

const Cena: React.FC<{ k: number; t: number }> = ({ k, t }) => {
  switch (k) {
    case 0: // gancho: janela oval de hoje e a passageira curiosa
    case 23: { // fecho: a briga pela janela, voltando à imagem do começo (loop)
      const briga = k === 23;
      return (
        <>
          <Ceu id={`c${k}`} cima="#c7b48f" baixo="#a8946e" />
          <rect x={0} y={1400} width={1080} height={520} fill="#8f7d5c" />
          <JanelaPerto forma="oval" x={740} y={720} w={400} h={600} t={t + k} id={`j${k}`} />
          <path d="M-20 1560 Q-20 1380 120 1380 L700 1380 Q780 1380 780 1460 L780 1640 L-20 1640 Z" fill="#3f6fae" stroke={TINTA} strokeWidth={10} />
          {briga ? (
            <>
              <Pessoa tipo="passageiro" x={290 + Math.sin(t * 9) * 30} y={1440} h={760} t={t} expr="bravo" olhar={1} bracoD={[120, 30]} pula={pulo(t, 9) * 0.4} />
              <Pessoa tipo="passageira" x={800 - Math.sin(t * 9) * 30} y={1430} h={740} t={t} fase={1} expr="rindo" olhar={-1} bracoE={[130, 20]} flip pula={pulo(t, 9, 3) * 0.4} />
            </>
          ) : (
            <Pessoa tipo="passageira" x={300} y={1480} h={900} t={t} expr="pensando" olhar={1} bracoD={[150, 70]} />
          )}
        </>
      );
    }
    case 1: // 1952: o Comet voando
      return (
        <>
          <Ceu id="c1" cima="#2f86d6" baixo="#8cc6ee" />
          {[0, 1, 2, 3].map((i) => <Nuvem key={i} x={1250 - ((t * 260 + i * 380) % 1600)} y={420 + i * 330} s={1 + (i % 2) * 0.5} />)}
          <Aviao x={480 + t * 40} y={1000 + Math.sin(t * 2) * 12} s={0.95} janela="quadrada" />
          <Chip x={540} y={560} t={t} txt="1952" />
        </>
      );
    case 2: // o primeiro jato: festa na pista
      return (
        <>
          <Ceu id="c2" cima="#3f8fd9" baixo="#9ccbee" />
          <rect x={0} y={1280} width={1080} height={640} fill="#8e9aa6" />
          <rect x={0} y={1280} width={1080} height={14} fill="#6d7884" />
          {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={i * 260 - ((t * 120) % 260)} y={1420} width={150} height={16} fill="#f4f1e8" />)}
          <Aviao x={560} y={1060} s={0.9} janela="quadrada" />
          <Pessoa tipo="reporter" x={190} y={1900} h={560} t={t} expr="feliz" bracoD={[150, 10]} pula={pulo(t, 8) * 0.5} />
          <Pessoa tipo="passageiro" x={540} y={1930} h={600} t={t} fase={1} expr="rindo" bracoE={[160, 0]} bracoD={[160, 0]} pula={pulo(t, 8, 2) * 0.6} />
          <Pessoa tipo="passageira" x={890} y={1900} h={560} t={t} fase={2} expr="feliz" bracoE={[150, 10]} pula={pulo(t, 8, 4) * 0.5} />
        </>
      );
    case 3: // janela quadrada grande, vista de fora, com passageiro acenando
      return (
        <>
          <rect x={0} y={0} width={1080} height={1920} fill="#b3bdc9" />
          {Array.from({ length: 16 }, (_, i) => <circle key={i} cx={60 + (i % 8) * 137} cy={i < 8 ? 300 : 1460} r={10} fill="#8e99a6" />)}
          <rect x={0} y={1330} width={1080} height={40} fill="#2f7f9a" />
          <defs><clipPath id="jq3"><rect x={250} y={470} width={580} height={640} rx={30} /></clipPath></defs>
          <g clipPath="url(#jq3)">
            <rect x={250} y={470} width={580} height={640} fill="#f1e3c8" />
            <Pessoa tipo="passageiro" x={540} y={1500} h={900} t={t} expr="feliz" bracoD={[150, 40 + Math.sin(t * 10) * 25]} />
          </g>
          <rect x={250} y={470} width={580} height={640} rx={30} fill="none" stroke={TINTA} strokeWidth={14} />
          <rect x={222} y={442} width={636} height={696} rx={44} fill="none" stroke="#c9ced6" strokeWidth={20} />
        </>
      );
    case 4: // cabine com janelas quadradas: todo mundo feliz
      return (
        <>
          <Ceu id="c4" cima="#c7b48f" baixo="#a8946e" />
          {[180, 540, 900].map((x, i) => <JanelaPerto key={x} forma="quadrada" x={x} y={640} w={220} h={250} t={t + i} id={`j4${i}`} />)}
          <rect x={0} y={1150} width={1080} height={770} fill="#8f7d5c" />
          <Pessoa tipo="passageiro" x={320} y={1990} h={720} t={t} expr="rindo" bracoE={[60, 40]} olhar={0.6} />
          <Pessoa tipo="passageira" x={770} y={1990} h={700} t={t} fase={1.4} expr="feliz" olhar={-0.6} bracoD={[40, 80]} />
        </>
      );
    case 5: // 1954: o céu fecha
      return (
        <>
          <Ceu id="c5" cima="#2b2d55" baixo="#e08a5a" />
          {[0, 1, 2].map((i) => <Nuvem key={i} x={1250 - ((t * 200 + i * 520) % 1600)} y={520 + i * 420} s={1.3} cor="#5b4a6e" op={0.8} />)}
          <Aviao x={540 + t * 30} y={1000} s={0.95} janela="quadrada" cor="#d8dbe2" />
          <Chip x={540} y={560} t={t} txt="1954" cor="#ff6b5a" />
        </>
      );
    case 6: { // o avião se parte no ar
      const q = liso(t, 0.25, 1.6);
      return (
        <>
          <Ceu id="c6" cima="#151733" baixo="#4b3a5a" />
          {[0, 1].map((i) => <Nuvem key={i} x={300 + i * 520} y={1450 + i * 120} s={1.6} cor="#3a3050" op={0.9} />)}
          <Aviao x={540} y={880 + q * 80} s={0.95} janela="quadrada" cor="#d8dbe2" quebra={q} />
                  </>
      );
    }
    case 7: // ninguém sabia o porquê
      return (
        <>
          <Ceu id="c7" cima="#4e5d6e" baixo="#7a8796" />
          <path d="M0 520 Q540 300 1080 520 L1080 1300 L0 1300 Z" fill="#6c7a8a" stroke={TINTA} strokeWidth={8} />
          <rect x={0} y={1300} width={1080} height={620} fill="#5a6572" />
          <Aviao x={540} y={1100} s={0.55} janela="quadrada" cor="#c9ced6" />
          <Pessoa tipo="engenheiro" x={520} y={1960} h={700} t={t} expr="pensando" olhar={0.5} bracoD={[160, 95]} />
          <Interrogacao x={850} y={760} t={t} />
        </>
      );
    case 8: { // o Comet descendo para o tanque
      const desce = liso(t, 0.1, 1.4);
      const yA = 640 + desce * 560;
      return (
        <>
          <Ceu id="c8" cima="#5d6b7a" baixo="#8a96a3" />
          <rect x={0} y={170} width={1080} height={40} fill="#3e4855" />
          <line x1={300} y1={210} x2={360} y2={yA - 60} stroke={TINTA} strokeWidth={8} />
          <line x1={780} y1={210} x2={720} y2={yA - 60} stroke={TINTA} strokeWidth={8} />
          <Aviao x={540} y={yA} s={0.75} janela="quadrada" cor="#d8dbe2" />
          <rect x={70} y={1180} width={940} height={620} fill="#3b8fd0" opacity={0.82} stroke={TINTA} strokeWidth={12} />
          <path d={`M70 1180 Q300 ${1165 + Math.sin(t * 6) * 10} 540 1180 T1010 1180`} stroke="#bfe3fb" strokeWidth={10} fill="none" />
          {desce > 0.9 ? [0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={260 + i * 110} cy={1170 - mola(t - 1.3) * (60 + (i % 3) * 40)} r={22} fill="#bfe3fb" opacity={1 - liso(t, 1.5, 1.8)} />) : null}
        </>
      );
    }
    case 9: // dentro do tanque, os engenheiros olhando
      return (
        <>
          <Ceu id="c9" cima="#5d6b7a" baixo="#8a96a3" />
          <rect x={40} y={300} width={1000} height={1080} fill="#3b8fd0" stroke={TINTA} strokeWidth={14} />
          <Aviao x={540} y={840} s={0.88} janela="quadrada" cor="#d8dbe2" />
          {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={100 + ((i * 83) % 880)} cy={1330 - ((t * 260 + i * 97) % 1000)} r={8 + (i % 3) * 5} fill="#cfe9ff" opacity={0.7} />)}
          <Pessoa tipo="engenheiro" x={200} y={1880} h={560} t={t} expr="normal" olhar={1} bracoD={[80, 60]} />
          <Pessoa tipo="engenheiro" x={880} y={1880} h={560} t={t} fase={2} expr="pensando" olhar={-1} flip bracoD={[160, 95]} />
        </>
      );
    case 10: // enche e esvazia, de novo e de novo
      return (
        <>
          <Ceu id="c10" cima="#2c3e57" baixo="#3b8fd0" />
          <Manometro x={540} y={820} t={t} />
          <g transform={`translate(540 1250) rotate(${t * 240})`}>
            <path d="M-110 0 A110 110 0 1 1 0 110" stroke="#ffd23f" strokeWidth={26} fill="none" strokeLinecap="round" />
            <path d="M-150 -10 L-110 40 L-70 -10 Z" fill="#ffd23f" />
          </g>
          <Pessoa tipo="engenheiro" x={170} y={1900} h={520} t={t} expr="normal" olhar={1} bracoD={[60, 70]} />
        </>
      );
    case 11: { // a cabine incha e desincha dentro da água
      const p = 1 + 0.07 * (0.5 - 0.5 * Math.cos(t * 5));
      return (
        <>
          <rect x={0} y={0} width={1080} height={1920} fill="#2f7fbf" />
          {Array.from({ length: 10 }, (_, i) => <circle key={i} cx={80 + i * 100} cy={1500 - ((t * 200 + i * 130) % 1300)} r={10} fill="#cfe9ff" opacity={0.6} />)}
          <g transform={`translate(540 860) scale(${p})`}>
            <circle r={330} fill="#d8dbe2" stroke={TINTA} strokeWidth={16} />
            <circle r={290} fill="#f1e3c8" />
            <rect x={-290} y={90} width={580} height={30} fill="#9a8b74" />
            {[-160, 0, 160].map((x) => <rect key={x} x={x - 50} y={-80} width={100} height={110} rx={8} fill="#7fc3f2" stroke={TINTA} strokeWidth={6} />)}
          </g>
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <g key={a} transform={`translate(540 860) rotate(${a}) translate(${380 * p + 10} 0)`}>
              <path d="M0 -26 L60 0 L0 26 Z M-50 -10 L0 -10 L0 10 L-50 10 Z" fill="#ffd23f" stroke={TINTA} strokeWidth={5} opacity={(p - 1) / 0.07} />
            </g>
          ))}
        </>
      );
    }
    case 12: { // o metal rasga
      const r = liso(t, 0.15, 0.9);
      return (
        <>
          <rect x={0} y={0} width={1080} height={1920} fill="#2f7fbf" />
          <rect x={60} y={260} width={960} height={1060} rx={20} fill="#d8dbe2" stroke={TINTA} strokeWidth={14} />
          {Array.from({ length: 24 }, (_, i) => <circle key={i} cx={120 + (i % 8) * 120} cy={340 + Math.floor(i / 8) * 440} r={9} fill="#a6adb7" />)}
          <path d={`M540 ${300} L${520 - 40 * r} ${500} L${570 + 50 * r} ${680} L${510 - 60 * r} ${860} L${580 + 60 * r} ${1050} L540 ${1280}`} stroke={TINTA} strokeWidth={12 + 40 * r} fill="none" strokeLinejoin="miter" />
          {r > 0.3 ? Array.from({ length: 8 }, (_, i) => <circle key={i} cx={540 + Math.sin(i * 1.9) * 140 * r} cy={800 - (t - 0.3) * (300 + i * 60)} r={14 + i * 3} fill="#cfe9ff" opacity={0.8} />) : null}
          <Pessoa tipo="engenheiro" x={210} y={1900} h={600} t={t} expr="assustado" bracoE={[150, 30]} bracoD={[150, 30]} treme={1} />
          <Pessoa tipo="engenheiro" x={870} y={1900} h={600} t={t} fase={2} expr="assustado" flip bracoE={[150, 30]} treme={1} />
        </>
      );
    }
    case 13: { // destroço tirado do mar: uma janela quadrada
      const sobe = liso(t, 0, 1.6);
      return (
        <>
          <Ceu id="c13" cima="#5f8fb3" baixo="#9dbfd8" />
          <rect x={0} y={1180} width={1080} height={740} fill="#2b6c99" />
          {[0, 1, 2, 3].map((i) => <path key={i} d={`M${-100 + ((t * 80 + i * 300) % 1300)} ${1240 + i * 120} q60 -26 120 0`} stroke="#9cc9ef" strokeWidth={10} fill="none" />)}
          <line x1={880} y1={300} x2={880} y2={1300} stroke={TINTA} strokeWidth={22} />
          <line x1={880} y1={320} x2={520} y2={260} stroke={TINTA} strokeWidth={18} />
          <line x1={540} y1={262} x2={540} y2={1060 - sobe * 420} stroke={TINTA} strokeWidth={6} />
          <g transform={`translate(540 ${1180 - sobe * 420}) rotate(${Math.sin(t * 3) * 6})`}>
            <path d="M-240 -120 L230 -150 L260 140 L-20 170 L-250 120 Z" fill="#8e99a6" stroke={TINTA} strokeWidth={12} strokeLinejoin="round" />
            <rect x={-90} y={-80} width={170} height={170} rx={8} fill="#5a7d99" stroke={TINTA} strokeWidth={10} />
            {[0, 1, 2].map((i) => <ellipse key={i} cx={-180 + i * 160} cy={180 + ((t * 300 + i * 60) % 140)} rx={8} ry={14} fill="#9cc9ef" />)}
          </g>
          <path d="M520 1720 L1000 1720 L940 1840 L580 1840 Z" fill="#c8453b" stroke={TINTA} strokeWidth={10} />
        </>
      );
    }
    case 14: // a lupa no canto da janela
      return (
        <>
          <Ceu id="c14" cima="#2b2d45" baixo="#45486a" />
          <Lupa x={520} y={840} t={t} />
        </>
      );
    case 15: { // a cabine incha como um balão
      const p = 1 + 0.12 * liso(t, 0.2, 1.6) + 0.02 * Math.sin(t * 5);
      return (
        <>
          <Ceu id="c15" cima="#1f5fa8" baixo="#8cc8f2" />
          {[0, 1].map((i) => <Nuvem key={i} x={1250 - ((t * 120 + i * 700) % 1500)} y={400 + i * 900} s={1.2} op={0.8} />)}
          <g transform={`translate(540 880) scale(${p})`}>
            <circle r={300} fill="#b3bdc9" stroke={TINTA} strokeWidth={16} />
            <circle r={262} fill="#f1e3c8" />
            <rect x={-262} y={80} width={524} height={28} fill="#9a8b74" />
            <g transform="scale(0.32)">
              <Pessoa tipo="passageiro" x={-260} y={260} h={560} t={t} expr="normal" />
              <Pessoa tipo="passageira" x={260} y={260} h={540} t={t} fase={1} expr="feliz" />
            </g>
          </g>
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <g key={a} transform={`translate(540 880) rotate(${a}) translate(${330 * p + 20} 0)`}>
              <path d="M0 -30 L70 0 L0 30 Z M-60 -12 L0 -12 L0 12 L-60 12 Z" fill="#ffd23f" stroke={TINTA} strokeWidth={5} />
            </g>
          ))}
        </>
      );
    }
    case 16: // na curva a força se espalha
      return (
        <>
          <Ceu id="c16" cima="#6fa985" baixo="#4f8a66" />
          <LinhasForca forma="oval" x={540} y={860} t={t} />
        </>
      );
    case 17: // no canto ela se concentra
      return (
        <>
          <Ceu id="c17" cima="#c9786a" baixo="#a85a4d" />
          <LinhasForca forma="quadrada" x={540} y={860} t={t} />
        </>
      );
    case 18: // o clipe dobrado
      return (
        <>
          <Ceu id="c18" cima="#c9a96e" baixo="#a8874f" />
          <g transform="translate(540 820) scale(1.7) translate(-540 -820)"><Clipe x={560} y={900} dobra={Math.sin(t * 7) * 40} quebrado={0} /></g>
        </>
      );
    case 19: { // ... até quebrar
      const qb = liso(t, 0.05, 0.4);
      return (
        <>
          <Ceu id="c19" cima="#c9a96e" baixo="#a8874f" />
          <g transform="translate(540 760) scale(1.5) translate(-540 -760)"><Clipe x={560} y={820} dobra={40} quebrado={qb} /></g>
          <Pessoa tipo="engenheiro" x={820} y={1900} h={620} t={t} expr="surpreso" flip bracoE={[150, 30]} />
        </>
      );
    }
    case 20: // hoje: janelas arredondadas
      return (
        <>
          <Ceu id="c20" cima="#2a86d8" baixo="#90c8ef" />
          <circle cx={860} cy={420} r={120} fill="#ffe27a" opacity={0.9} />
          {[0, 1, 2].map((i) => <Nuvem key={i} x={1250 - ((t * 240 + i * 520) % 1600)} y={700 + i * 380} s={1.1} />)}
          <Aviao x={500 + t * 40} y={1050} s={0.95} janela="oval" cor="#f7f8fa" faixa="#8b3dff" />
          <Chip x={540} y={560} t={t} txt="HOJE" cor="#7be3a3" />
        </>
      );
    case 21: // fileira de janelas ovais com gente feliz
      return (
        <>
          <rect x={0} y={0} width={1080} height={1920} fill="#b3bdc9" />
          <rect x={0} y={1300} width={1080} height={36} fill="#8b3dff" />
          {[200, 540, 880].map((x, i) => (
            <g key={x}>
              <defs><clipPath id={`o21${i}`}><rect x={x - 130} y={560} width={260} height={380} rx={130} /></clipPath></defs>
              <g clipPath={`url(#o21${i})`}>
                <rect x={x - 130} y={560} width={260} height={380} fill="#f1e3c8" />
                <Pessoa tipo={(["passageira", "piloto", "passageiro"] as const)[i]} x={x} y={1240} h={520} t={t} fase={i} expr={i === 1 ? "rindo" : "feliz"} />
              </g>
              <rect x={x - 130} y={560} width={260} height={380} rx={130} fill="none" stroke={TINTA} strokeWidth={12} />
            </g>
          ))}
        </>
      );
    case 22: // até a porta tem cantos curvos
      return (
        <>
          <rect x={0} y={0} width={1080} height={1920} fill="#b3bdc9" />
          <rect x={300} y={360} width={480} height={980} rx={110} fill="#2a2f3a" stroke={TINTA} strokeWidth={14} />
          <rect x={300} y={360} width={480} height={980} rx={110} fill="none" stroke="#ffd23f" strokeWidth={10} strokeDasharray="60 30" strokeDashoffset={-t * 120} />
          <rect x={330} y={390} width={420} height={920} rx={90} fill="#f1e3c8" />
          <Pessoa tipo="comissaria" x={540} y={1300} h={760} t={t} expr="feliz" bracoD={[150, 30 + Math.sin(t * 9) * 25]} />
          <rect x={780} y={700} width={60} height={240} rx={30} fill="#c9ced6" stroke={TINTA} strokeWidth={8} />
        </>
      );
    default:
      return null;
  }
};

const Video: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const k = cenaEm(t);
  const tl = t - CENAS[k];
  const zoom = 1 + 0.045 * liso(tl, 0, (CENAS[k + 1] ?? DURACAO) - CENAS[k]); // aproximação lenta dentro do plano
  const chicote = BLOCO.has(k) ? (1 - liso(tl, 0, 0.22)) * 1080 : 0;
  // frase do topo e palavra do centro
  const frase = [...FRASES].reverse().find(([s]) => t >= s - 0.15);
  const w = PALAVRAS.find((p, i) => t >= p.start && t < (PALAVRAS[i + 1]?.start ?? p.end + 0.6));
  const palavra = w ? w.text.replace(/[?,.!:]/g, "").toUpperCase() : "";
  const pop = w ? mola(t - w.start, 14, 9) : 0;
  const gancho = t < 2.4;
  return (
    <AbsoluteFill style={{ backgroundColor: "#1e1b2e" }}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute" }}>
        <g transform={`translate(${chicote} 0) translate(540 960) scale(${zoom}) translate(-540 -960)`}>
          <Cena k={k} t={tl} />
        </g>
      </svg>
      {gancho ? (
        <div style={{ position: "absolute", top: 190, left: 40, right: 40, textAlign: "center", fontFamily: BALOO, fontWeight: 800, lineHeight: 1.0, WebkitTextStroke: "14px #1e1b2e", paintOrder: "stroke fill" }}>
          <div style={{ fontSize: 112, color: "#fff" }}>POR QUE A JANELA</div>
          <div style={{ fontSize: 132, color: "#ffd23f", transform: `scale(${1 + 0.05 * Math.sin(t * 6)})` }}>É REDONDA?</div>
        </div>
      ) : frase ? (
        <div style={{ position: "absolute", top: 180, left: 60, right: 60, display: "flex", justifyContent: "center" }}>
          <div style={{ background: "rgba(30,27,46,.82)", color: "#fff", fontFamily: BALOO, fontWeight: 600, fontSize: 46, lineHeight: 1.18, padding: "16px 28px", borderRadius: 24, textAlign: "center" }}>{frase[1]}</div>
        </div>
      ) : null}
      {!gancho && palavra ? (
        <div style={{ position: "absolute", top: 1170, left: 0, right: 0, textAlign: "center", fontFamily: BALOO, fontWeight: 800, fontSize: 124, lineHeight: 1,
          color: DESTAQUE.has(palavra) ? "#ffd23f" : "#fff", WebkitTextStroke: "16px #1e1b2e", paintOrder: "stroke fill", transform: `scale(${0.6 + 0.4 * pop})` }}>{palavra}</div>
      ) : null}
      <Audio src={staticFile("narracao.wav")} />
      <Audio src={staticFile("sons.wav")} volume={0.55} />
      <Audio src={staticFile("trilha.mp3")} volume={(f) => volumeTrilha(f / FPS, PALAVRAS)} />
    </AbsoluteFill>
  );
};

export const RemotionRoot: React.FC = () => (
  <Composition id="Video" component={Video} durationInFrames={Math.round(DURACAO * FPS)} fps={FPS} width={1080} height={1920} />
);
