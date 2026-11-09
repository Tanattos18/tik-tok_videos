---
name: canal-por-dentro
description: Produz e agenda sozinho os vídeos do canal "como funciona por dentro" (Akylla Studio) seguindo as políticas do canal, e guarda cada ideia ou correção nova do usuário nessas políticas. Use quando o usuário pedir o próximo vídeo do canal, passar um tema, pedir para agendar mais vídeos, mexer na lista de temas, ou der uma ideia, crítica ou regra nova sobre o Akylla (visual, nicho, tela, voz, horários).
---

# Canal "como funciona por dentro" (Akylla Studio)

O sistema fica em `canal/` (repositório privado `Tanattos18/tik-tok_videos`). Comandos a partir de `canal/`.

## 1. Sempre primeiro: ler as políticas

```bash
node scripts/politicas.mjs
```

Tudo o que está ali vale para o vídeo, sem o usuário precisar repetir: nicho, roteiro, visual 3D, informação na
tela, som, conferência, publicação, custo zero. O passo a passo técnico está em `PROCESSO.md`.

## 2. Se o usuário der uma ideia, crítica ou regra nova

Antes de produzir, guarde-a nas políticas, na seção certa (veja `node scripts/politicas.mjs secoes`):

```bash
node scripts/politicas.mjs adicionar 3 "Peças girando sempre com desfoque de movimento"
```

- Escreva a regra em uma frase, no imperativo, do jeito que vale para todos os vídeos seguintes.
- Se ela contradiz uma regra antiga, edite `POLITICAS.md` e troque a antiga (a nova vale).
- Se for um pedido só para um vídeo, não vira política.
- Faça commit (`git add POLITICAS.md && git commit -m "Políticas: ..." && git push`).
- Diga ao usuário em uma linha o que foi registrado.

## 3. Produzir

Siga `PROCESSO.md` do início ao fim, sem pedir aprovação, aplicando as políticas. Tema fora da lista:
`node scripts/fila.mjs adicionar` e produza esse. Na conferência, use a seção 6 das políticas como lista de checagem.
