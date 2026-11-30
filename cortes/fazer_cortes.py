"""Cortes automáticos de lives de games em PT-BR (chamado pelo "Fazer cortes.bat").

Para cada live: atualiza o git, lê as políticas (canais/cortes/POLITICAS.md e config.json), pega a próxima live da
fila (ou busca as maiores lives de games em PT-BR de hoje), escuta, pede ao Claude os melhores momentos, monta os
cortes em videos-prontos/cortes/, põe na fila de postagem e envia o estado ao git.
Tudo vem do git: políticas e fila (canais/cortes) e o código do clipper e da postagem (.claude/skills do estúdio).
Nada é publicado: quem posta é a pessoa (skill postar-shorts).

Uso: python fazer_cortes.py [--quantidade N] [--so-decidir] [--so-verificar]
Saída: 0 terminou | 1 parou sem terminar | 2 falta instalar algo | 3 já tem outra janela | 4 nada para fazer
"""
import argparse
import json
import math
import os
import re
import shutil
import subprocess
import sys
import time
from datetime import datetime
from pathlib import Path
from urllib.parse import quote_plus

AQUI = Path(__file__).resolve().parent                 # canais/cortes
RAIZ = AQUI.parents[1]                                 # pasta do estúdio
SKILLS = RAIZ / ".claude" / "skills"  # o código vem do git do estúdio (git pull atualiza regras e programas)
CLIP = SKILLS / "clipper-gta6" / "scripts" / "clip.py"
POSTAR = SKILLS / "postar-shorts" / "scripts" / "postar.py"
CASA = Path(os.environ.get("CLIPPER_GTA6_HOME", Path.home() / "clipper-gta6"))
LIVES, CONFIG = AQUI / "lives.json", AQUI / "config.json"
LOGS = RAIZ / "logs"
GTA6 = re.compile(r"\bgta\s*(6|vi)\b", re.I)
GTA5 = re.compile(r"\bgta\s*(5|v)\b(?!i)", re.I)
# palavras e letras típicas do português no título (o YouTube nem sempre informa o idioma da live)
PT = re.compile(r"[ãõçê]|\b(ao vivo|jogando|galera|primeira vez|n[ãa]o|pra|com|do|da|meu|zerando|zerei)\b", re.I)


class Parou(Exception):
    pass


def passo(t):
    print(f"\n== {t}", flush=True)


def aviso(t):
    print(f"   {t}", flush=True)


def ler(arq, padrao):
    try:
        return json.loads(Path(arq).read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return padrao


def gravar(arq, dados, indent=1):
    tmp = Path(arq).with_suffix(".tmp")
    tmp.write_text(json.dumps(dados, ensure_ascii=False, indent=indent) + "\n", encoding="utf-8")
    tmp.replace(arq)  # grava inteiro ou nada


# ---------------------------------------------------------------- programas
def env_clip(cfg):
    return dict(os.environ, CLIPPER_CORTES=str(RAIZ / cfg["pasta_videos"]), PYTHONIOENCODING="utf-8",
                PYTHONUTF8="1")


def clip(cfg, *args):
    """Roda um comando do clipper. Repete enquanto ele disser AINDA TRABALHANDO (o trabalho segue em segundo plano)."""
    while True:
        r = subprocess.run([sys.executable, str(CLIP), *args], capture_output=True, text=True, encoding="utf-8",
                           errors="replace", env=env_clip(cfg), cwd=str(RAIZ))
        out = (r.stdout or "") + (r.stderr or "")
        progresso = [l.strip() for l in out.splitlines() if re.search(r"escutei|baixado|Corte \d+/|PRONTO", l)]
        if progresso:
            aviso(progresso[-1])
        if "AINDA TRABALHANDO" not in out:
            return r.returncode, out
        time.sleep(60)


def ytdlp_json(args):
    sys.path.insert(0, str(CLIP.parent))
    from comum import ytdlp  # noqa: E402  (o yt-dlp do ambiente do clipper, sempre atualizado)
    r = subprocess.run(ytdlp() + ["--no-warnings", *args], capture_output=True, text=True, encoding="utf-8",
                       errors="replace")
    try:
        return json.loads(r.stdout)
    except ValueError:
        return None


def verificar():
    falta = []
    if not CLIP.exists():
        falta.append("falta .claude\\skills\\clipper-gta6 no estúdio (faça git pull)")
    if not POSTAR.exists():
        falta.append("falta .claude\\skills\\postar-shorts no estúdio (faça git pull)")
    if not shutil.which("claude"):
        falta.append("o Claude Code (comando 'claude') não foi encontrado")
    if not shutil.which("git"):
        falta.append("o Git não foi encontrado")
    if not CONFIG.exists():
        falta.append("falta canais\\cortes\\config.json (faça git pull nos canais)")
    return falta


def git(repo, *args):
    r = subprocess.run(["git", "-C", str(repo), *args], capture_output=True, text=True, encoding="utf-8",
                       errors="replace")
    return r.returncode, (r.stdout + r.stderr).strip()


def atualizar_git():
    for repo, qual in ((RAIZ, "estúdio"), (RAIZ / "canais", "canais")):
        rc, saida = git(repo, "pull", "--ff-only", "-q")
        if rc:
            aviso(f"Aviso: não deu para atualizar o git do {qual}; sigo com o que está neste computador.")


def enviar_git(msg, live):
    assinatura = "\n\nCo-Authored-By: Claude <noreply@anthropic.com>"
    pastas_txt = [f"{ler(CONFIG, {}).get('pasta_videos', 'videos-prontos/cortes')}/{live['nome']}"] if live.get("nome") else []
    for repo, caminhos, qual in ((RAIZ / "canais", ["cortes/lives.json"], "canais"),
                                 (RAIZ, pastas_txt, "estúdio")):
        if not caminhos:
            continue
        git(repo, "add", "-A", "--", *caminhos)
        rc, mudou = git(repo, "diff", "--cached", "--name-only")
        if not mudou:
            continue
        arq = LOGS / "commit-msg.txt"
        arq.write_text(msg + assinatura, encoding="utf-8")
        git(repo, "commit", "-q", "-F", str(arq))
        rc, saida = git(repo, "push", "-q")
        if rc:
            git(repo, "pull", "--rebase", "-q")
            rc, saida = git(repo, "push", "-q")
        aviso(f"git do {qual} enviado ao GitHub" if not rc else
              f"Aviso: o commit ficou só neste computador (git do {qual}): {saida.splitlines()[-1] if saida else ''}")


# ---------------------------------------------------------------- escolher a live
def detalhes(vid):
    j = ytdlp_json(["-J", "--skip-download", f"https://www.youtube.com/watch?v={vid}"]) or {}
    return {k: j.get(k) for k in ("id", "title", "channel", "channel_id", "channel_follower_count", "view_count",
                                  "duration", "language", "live_status", "was_live", "availability", "age_limit")}


def motivo_descarte(d, cfg, trilha="pt"):
    if not d.get("id"):
        return "não consegui ler a live"
    if d["live_status"] in ("is_live", "is_upcoming", "post_live"):
        return "ainda ao vivo"
    if not d["was_live"] and d["live_status"] != "was_live":
        return "não é live (vídeo editado/postado)"  # vídeo editado: Content ID certo e conteúdo reutilizado
    if d["availability"] not in (None, "public") or (d["age_limit"] or 0) >= 18:
        return "trancada (idade, membros ou privada)"
    if d["channel"] in cfg["bloqueados"] or d["channel_id"] in cfg["bloqueados"]:
        return "canal bloqueado nas políticas"
    minimo = cfg["legendado"]["min_inscritos"] if trilha == "en" else cfg["min_inscritos"]
    if (d["channel_follower_count"] or 0) < minimo:
        return f"canal pequeno ({d['channel_follower_count'] or 0:,} inscritos)".replace(",", ".")
    lang = (d["language"] or "").lower()
    if trilha == "en":  # trilha legendada: só inglês (a fala é conferida de novo depois de escutar)
        if lang and not lang.startswith("en"):
            return f"não é inglês (idioma {lang})"
        if not lang and PT.search(d["title"] or ""):
            return "o título parece PT-BR (vai na trilha PT-BR)"
    elif lang and not lang.startswith("pt"):
        return f"não é PT-BR (idioma {lang})"
    elif not lang and not PT.search(d["title"] or ""):
        return "o título não parece PT-BR"
    if (d["duration"] or 0) < cfg["duracao_minima_min"] * 60:
        return "curta demais"
    return ""


def chave(canal, titulo):
    """Mesmo canal + mesmo título = a mesma live (ex.: o canal subiu de novo com outro link)."""
    return f"{(canal or '').lower()}|{re.sub(r'[^a-z0-9]+', '', (titulo or '').lower())}"


def buscar(cfg, lives, trilha="pt"):
    """As maiores lives de hoje: trilha "pt" (PT-BR, GTA 6 primeiro, depois outros jogos) ou "en" (inglês, GTA 6,
    vira legendado PT-BR). Nunca uma que já está no lives.json."""
    conhecidos = {l["id"] for l in lives}
    ja_usadas = {chave(l.get("canal"), l.get("titulo")) for l in lives}
    vistos = {}
    buscas = ((0, cfg["legendado"]["termos"]),) if trilha == "en" else ((0, cfg["termos_gta6"]), (1, cfg["termos_outros"]))
    for prio, termos in buscas:
        for termo in termos:
            url = f"https://www.youtube.com/results?search_query={quote_plus(termo)}&sp=EgQIAhgC"  # hoje + 20 min+
            j = ytdlp_json(["--flat-playlist", "-J", "--playlist-end", str(cfg["resultados_por_termo"]), url]) or {}
            for v in j.get("entries") or []:
                t = v.get("title") or ""
                if not v.get("id") or v["id"] in conhecidos or (v.get("duration") or 0) < cfg["duracao_minima_min"] * 60:
                    continue
                if prio == 0 and (not GTA6.search(t) or GTA5.search(t)):
                    continue
                if chave(v.get("channel"), t) in ja_usadas:
                    continue  # a mesma live com outro link
                vistos.setdefault(v["id"], {**v, "_prio": prio})
    for v in sorted(vistos.values(), key=lambda v: (v["_prio"], -(v.get("view_count") or 0)))[:cfg["checar_no_maximo"]]:
        d = detalhes(v["id"])
        motivo = motivo_descarte(d, cfg, trilha)
        if motivo:
            aviso(f"pulei '{(v.get('title') or '')[:60]}' ({v.get('channel') or '?'}): {motivo}")
            conhecidos.add(v["id"])
            continue
        horas = (d["duration"] or 0) / 3600
        trechos = max(cfg["trechos_min"], min(cfg["trechos_max"], math.ceil(horas * cfg["trechos_por_hora"])))
        return {"id": d["id"], "url": f"https://www.youtube.com/watch?v={d['id']}", "titulo": d["title"],
                "canal": d["channel"], "inscritos": d["channel_follower_count"], "views": d["view_count"],
                "duracao_min": round((d["duration"] or 0) / 60), "jogo": "GTA 6" if v["_prio"] == 0 else "outro",
                "idioma": trilha, "trechos": trechos, "status": "pendente",
                "atualizado": datetime.now().isoformat(timespec="minutes")}
    return None


def proxima_trilha(cfg, lives):
    """Alterna: depois de uma live PT-BR cortada, uma em inglês (legendado), e vice-versa."""
    if not cfg.get("legendado", {}).get("ativo"):
        return "pt"
    cortadas = [l for l in lives if l["status"] == "cortada"]
    return "en" if not cortadas or cortadas[-1].get("idioma", "pt") == "pt" else "pt"


def proxima(cfg, lives, so_ver=False):
    em_andamento = [l for l in lives if l["status"] not in ("cortada", "descartada")]
    if em_andamento:
        return em_andamento[0]  # retoma a que ficou pela metade
    nova = None
    primeira = proxima_trilha(cfg, lives)
    for trilha in (primeira, "pt" if primeira == "en" else "en"):  # sem live numa trilha hoje, tenta a outra
        if trilha == "en" and not cfg.get("legendado", {}).get("ativo"):
            continue
        passo("Buscando as maiores lives de hoje: " + ("em inglês (vai legendado em PT-BR)" if trilha == "en"
                                                       else "em PT-BR (GTA 6 primeiro)"))
        nova = buscar(cfg, lives, trilha)
        if nova:
            break
    if nova and not so_ver:  # a opção V só mostra: não mexe na fila
        lives.append(nova)
        gravar(LIVES, lives)
        # já vai pro git na hora: outra rodada (ou outro computador) nunca pega a mesma live
        enviar_git(f"Cortes: live escolhida ({nova['canal']}: {nova['titulo'][:50]})", nova)
    return nova


# ---------------------------------------------------------------- o Claude escolhe os momentos
def rodar_claude(cfg, live, pasta):
    prod = ler(RAIZ / "canais" / "producao" / "config.json", {})
    modelo = cfg.get("modelo") or prod.get("modelo", "sonnet")
    trocas = {"{{CANDIDATOS}}": str(pasta / "candidatos.txt"), "{{SAIDA}}": str(pasta / "momentos" / "candidatos.json"),
              "{{NOTA}}": str(cfg["nota_minima"]), "{{STREAMER}}": live["canal"] or "?",
              "{{TITULO_LIVE}}": live["titulo"] or "", "{{JOGO}}": live["jogo"]}
    arq = "pedido-cortes-legendado.md" if live.get("idioma") == "en" else "pedido-cortes.md"
    pedido = (RAIZ / "canais" / "producao" / arq).read_text(encoding="utf-8")
    for k, v in trocas.items():
        pedido = pedido.replace(k, v)
    texto_pedido = (AQUI / "POLITICAS.md").read_text(encoding="utf-8") + "\n\n" + pedido
    (LOGS / "pedido-cortes.md").write_text(texto_pedido, encoding="utf-8")  # cópia só para consulta
    saida = pasta / "momentos" / "candidatos.json"
    for t in range(1, int(prod.get("tentativas_se_limite", 10)) + 1):
        log = LOGS / f"{datetime.now():%Y-%m-%d-%H%M}-cortes.txt"
        passo(f"O Claude está lendo a live e escolhendo os momentos (tentativa {t}, modelo {modelo}). Log: {log.name}")
        with open(log, "w", encoding="utf-8") as f:
            # o pedido vai pela entrada (stdin), não por arquivo: plugins do Claude (ex.: context-mode) bloqueiam a
            # leitura de arquivo grande e o Claude parava sem fazer nada (20/11/2026)
            p = subprocess.Popen([shutil.which("claude"), "-p",
                                  "--model", modelo, "--allowedTools", "Read,Write,Glob,Grep", "--output-format", "text"],
                                 cwd=str(RAIZ), stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
                                 text=True, encoding="utf-8", errors="replace")
            p.stdin.write(texto_pedido)
            p.stdin.close()
            for linha in p.stdout:
                print("   " + linha.rstrip(), flush=True)
                f.write(linha)
            p.wait()
        if saida.exists() and saida.stat().st_size > 20:
            return True
        texto = log.read_text(encoding="utf-8", errors="replace")
        if re.search(r"hit your .*limit|usage limit|limite de uso|rate limit", texto, re.I):
            espera = int(prod.get("espera_minutos_se_limite", 30))
            passo(f"Limite do plano atingido. Espero {espera} min e continuo (pode fechar e abrir depois).")
            time.sleep(60 * espera)
            continue
        return False
    return False


def processar(cfg, lives, live):
    def salvar(**k):
        live.update(k, atualizado=datetime.now().isoformat(timespec="minutes"))
        gravar(LIVES, lives)

    if live["status"] in ("pendente", "preparando"):
        salvar(status="preparando")
        passo(f"Escutando a live inteira ({live['duracao_min']} min). Live longa leva horas: pode deixar rodando.")
        for tentativa in range(3):
            rc, out = clip(cfg, "preparar", live["url"], "--trechos", str(live["trechos"]),
                           "--modelo", cfg.get("modelo_escuta", "small"))
            if "PRONTO PRA ESCOLHER" in out or "AINDA ESTÁ AO VIVO" in out or "NÃO DÁ PRA BAIXAR" in out:
                break
            if tentativa < 2 and ("yt-dlp" in out or "DEU ERRO" in out):
                # falha passageira do YouTube no download (já aconteceu): espera e tenta de novo; na 3ª, atualiza o baixador
                aviso(f"O download falhou (tentativa {tentativa + 1} de 3). Tento de novo em 1 min.")
                time.sleep(60)
                if tentativa == 1:
                    clip(cfg, "instalar")
        if "AINDA ESTÁ AO VIVO" in out or "NÃO DÁ PRA BAIXAR" in out:
            salvar(status="descartada", motivo="o site não deixa baixar ou ainda está ao vivo")
            return "descartada"
        m = re.search(r"PRONTO PRA ESCOLHER: (\S+)", out)
        if not m:
            raise Parou("a escuta não terminou:\n" + "\n".join(out.splitlines()[-12:]))
        salvar(nome=m.group(1))
        idioma = ler(CASA / "trabalho" / live["nome"] / "transcricao.json", {}).get("idioma")
        esperado = live.get("idioma", "pt")
        if idioma != esperado:
            salvar(status="descartada", motivo=f"a fala é em '{idioma}', não {'PT-BR' if esperado == 'pt' else 'inglês'}")
            return "descartada"
        salvar(status="escolhendo")
    pasta = CASA / "trabalho" / live["nome"]
    if live["status"] == "escolhendo":
        if not rodar_claude(cfg, live, pasta):
            raise Parou("o Claude não escreveu os momentos (veja o último log em logs\\). Nada foi perdido: "
                        "rode de novo que ele continua daqui.")
        rc, out = clip(cfg, "escolher", live["nome"], "--manter", "999", "--nota-minima", str(cfg["nota_minima"]))
        print("\n".join("   " + l for l in out.splitlines() if l.strip()), flush=True)
        if rc:
            raise Parou("não consegui escolher os cortes:\n" + out[-800:])
        if not ler(pasta / "escolhidos.json", {}).get("cortes"):
            salvar(status="descartada", motivo=f"nenhum momento com nota {cfg['nota_minima']} ou mais")
            return "descartada"
        salvar(status="montando")
    if live["status"] == "montando":
        passo("Montando os cortes (1080x1920, 60 fps, legenda palavra por palavra)")
        for tentativa in range(3):
            rc, out = clip(cfg, "fazer", live["nome"])
            if "CORTES PRONTOS" in out:
                break
            if "NÃO CONSEGUI BAIXAR" in out and tentativa < 2:
                aviso("O YouTube recusou um pedaço: atualizo o baixador e tento de novo.")
                clip(cfg, "instalar")
                continue
            raise Parou("a montagem parou:\n" + "\n".join(out.splitlines()[-12:]))
        n = len(list((RAIZ / cfg["pasta_videos"] / live["nome"]).glob("corte_*.mp4")))
        subprocess.run([sys.executable, str(POSTAR), "fila"], env=env_clip(cfg))
        if (CASA / "postagens" / "token.json").exists():  # canal já autorizado: já sobe os próximos dias, agendados
            passo("Enviando ao YouTube os Shorts dos próximos dias (agendados)")
            subprocess.run([sys.executable, str(POSTAR), "enviar", "--real"], env=env_clip(cfg))
        salvar(status="cortada", cortes=n)
        enviar_git(f"Cortes: {live['canal']} ({n} Shorts) prontos e na fila de postagem", live)
    return "cortada"


# ---------------------------------------------------------------- principal
def main():
    sys.exit("Canal de cortes (DKS GAMES) encerrado pelo usuário em 30/11/2026: nada é cortado nem postado. O código fica só de arquivo.")
    a = argparse.ArgumentParser()
    a.add_argument("--quantidade", type=int, default=1)
    a.add_argument("--so-decidir", action="store_true")
    a.add_argument("--so-verificar", action="store_true")
    a = a.parse_args()
    LOGS.mkdir(exist_ok=True)
    passo("Conferindo os programas")
    falta = verificar()
    if falta:
        print("!! Falta instalar ou consertar (nada foi gasto do plano):", *falta, sep="\n   - ")
        return 2
    aviso("tudo certo")
    if a.so_verificar:
        return 0
    trava = LOGS / "producao-cortes.trava"
    if trava.exists():
        pid = trava.read_text().strip()
        r = subprocess.run(["tasklist", "/FI", f"PID eq {pid}", "/NH"], capture_output=True, text=True)
        if pid and pid in r.stdout:
            print(f"!! Já tem uma janela fazendo cortes (processo {pid}). Espere ela terminar.")
            return 3
    if not a.so_decidir:
        trava.write_text(str(os.getpid()))
    feitas, descartes = [], 0
    try:
        i = 0
        while i < a.quantidade:
            passo(f"Live {i + 1} de {a.quantidade}: atualizando o git e lendo as políticas")
            atualizar_git()
            cfg, lives = ler(CONFIG, {}), ler(LIVES, [])
            live = proxima(cfg, lives, a.so_decidir)
            if not live:
                print("!! Não achei live nova de games em PT-BR que passe nas políticas hoje. Tente mais tarde.")
                return 4 if not feitas else 0
            passo(f"Escolhida: {live['titulo']} | {live['canal']} | {live['duracao_min']} min | "
                  f"{live['jogo']} | {live['trechos']} trechos")
            if a.so_decidir:
                return 0
            try:
                r = processar(cfg, lives, live)
            except Parou as e:
                print(f"\n!! Parei: {e}")
                return 1
            if r == "descartada":
                aviso(f"Live descartada: {live.get('motivo')}. Vou para a próxima.")
                enviar_git(f"Cortes: live descartada ({live['canal']}: {live.get('motivo')})", {})
                descartes += 1
                if descartes >= 5:
                    print("!! Cinco lives descartadas seguidas: parei. Veja canais\\cortes\\lives.json.")
                    return 1
                continue
            feitas.append(f"{live['canal']}: {live.get('cortes', 0)} cortes")
            i += 1
    finally:
        if not a.so_decidir:
            trava.unlink(missing_ok=True)
    passo("Fim. Nada foi publicado. Cortes em " + str(RAIZ / ler(CONFIG, {}).get("pasta_videos", "")))
    for f in feitas:
        aviso("- " + f)
    if feitas:
        subprocess.run(["explorer", str(RAIZ / ler(CONFIG, {})["pasta_videos"])])
    return 0


if __name__ == "__main__":
    sys.exit(main())
