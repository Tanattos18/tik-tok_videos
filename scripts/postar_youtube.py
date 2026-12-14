"""Postagem automática no YouTube do Akylla Studio (vídeos do Akylla, do Tamanho de Tudo e do "Por que?") pela API oficial do YouTube.
Autorizada pelo usuário em 30/11/2026 (exceção da Regra nº 1 do CLAUDE.md). Grátis; o TikTok continua manual.

Lê a seção YouTube do .txt de cada vídeo pronto (videos-prontos/akylla e videos-prontos/tamanho) e preenche tudo:
título, descrição, tags, categoria, idioma, "não é para crianças", "não é conteúdo sintético" e a data de publicação
(o vídeo sobe privado e o YouTube publica sozinho na hora do .txt), a playlist da série (cria se não existir) e a legenda .srt. O comentário vai depois que o vídeo fica público
(a API não deixa fixar: fixe no celular).

Uso (Python da venv de voz, a partir da raiz do estúdio):
  programas/voz/.venv/Scripts/python canais/scripts/postar_youtube.py autorizar     (uma vez: abre o navegador; você faz o login)
  ... postar_youtube.py enviar            TESTE: mostra campo por campo o que enviaria, sem enviar
  ... postar_youtube.py enviar --real     envia os vídeos prontos com data futura
  ... postar_youtube.py conferir          status de cada vídeo enviado; comenta os que já estão públicos; avisa se travou

Acesso ao canal fora do git e fora do AppData: C:\\estudio-video\\youtube-akylla (client_secret.json, token.json,
config.json, enviados.json, log.txt). Passo a passo do Google Cloud: canais/producao/POSTAGEM-YOUTUBE.md.
"""
import json
import os
import re
import subprocess
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
DADOS = Path(os.environ.get("ESTUDIO_FERRAMENTAS", r"C:\estudio-video")) / "youtube-akylla"
TOKEN, SEGREDO, CONF, ENVIADOS, LOG = (DADOS / n for n in ("token.json", "client_secret.json", "config.json", "enviados.json", "log.txt"))
ESCOPOS = ["https://www.googleapis.com/auth/youtube.upload", "https://www.googleapis.com/auth/youtube.force-ssl"]
BRT = timezone(timedelta(hours=-3))  # Brasília sem horário de verão
CANAIS = {"akylla": "", "tamanho": "--tamanho", "porque": "--porque"}  # os três postam no canal Akylla Studio (Por que? desde 14/12/2026)
# duração aceita por canal: tudo acima de 60 s (o TikTok só paga vídeo de mais de 1 minuto, 14/12/2026); igual ao PerfilMedidor do motor
PERFIL = {"akylla": ["--min-dur", "61", "--max-dur", "80", "--ritmo-min", "2.5", "--parado-max", "5"],  # pixel por dentro
          "tamanho": ["--min-dur", "61", "--max-dur", "80"], "porque": ["--min-dur", "61", "--max-dur", "95"]}
CATEGORIAS = {"ciência e tecnologia": "28", "educação": "27", "entretenimento": "24", "comédia": "23", "autos e veículos": "2",
              "pessoas e blogs": "22", "filme e animação": "1"}
ENVIOS_POR_DIA = 5  # a cota grátis da API dá uns 6 envios por dia; folga para os comentários


def log(msg):
    DADOS.mkdir(parents=True, exist_ok=True)
    linha = f"{datetime.now(BRT):%d/%m %H:%M}  {msg}"
    print(linha, flush=True)
    with LOG.open("a", encoding="utf-8") as f:
        f.write(linha + "\n")


def ler_json(arq, padrao):
    try:
        return json.loads(arq.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return padrao


def gravar_json(arq, dados):
    DADOS.mkdir(parents=True, exist_ok=True)
    arq.write_text(json.dumps(dados, ensure_ascii=False, indent=2), encoding="utf-8")


# ------------------------------------------------------------------ leitura do .txt
def bloco(linhas, cabecalho, fim):
    """Linhas entre a que começa com `cabecalho` e a próxima que começa com algum de `fim`."""
    for i, l in enumerate(linhas):
        if l.startswith(cabecalho):
            out = []
            for m in linhas[i + 1:]:
                if any(m.startswith(f) for f in fim):
                    break
                out.append(m)
            return "\n".join(out).strip("\n")
    return ""


def ler_txt(arq):
    t = arq.read_text(encoding="utf-8")
    linhas = t.splitlines()
    m = re.search(r"Postar em:.*?(\d{2})/(\d{2})/(\d{4}) às (\d{1,2})h(\d{2})?", t)
    quando = datetime(int(m[3]), int(m[2]), int(m[1]), int(m[4]), int(m[5] or 0), tzinfo=BRT) if m else None
    # só a seção do YouTube (no Akylla é a 3, no Tamanho a 4): do "== N. YOUTUBE" até o próximo "== "
    ini = next((i for i, l in enumerate(linhas) if l.startswith("== ") and "YOUTUBE" in l), None)
    sec = linhas[ini + 1:] if ini is not None else []
    fim_sec = next((i for i, l in enumerate(sec) if l.startswith("== ")), len(sec))
    sec = sec[:fim_sec]
    titulo = bloco(sec, "TÍTULO", ("DESCRIÇÃO",)).strip()
    descricao = bloco(sec, "DESCRIÇÃO", ("TAGS",)).strip()
    tags_txt = bloco(sec, "TAGS", ("CONFIGURAÇÃO",)).strip()
    tags = [x.strip() for x in tags_txt.replace("\n", ",").split(",") if x.strip()]
    conf = bloco(sec, "CONFIGURAÇÃO", ("== ",))
    cat = re.search(r"Categoria:\s*([^|\n]+)", conf)
    categoria = CATEGORIAS.get((cat[1].strip().lower() if cat else ""), "28")
    com = re.search(r"Comentário fixado[^:]*:\s*(.+)", conf)
    comentario = com[1].strip().strip('"“”').strip() if com else ""
    pl = re.search(r"Playlist[^:]*:\s*(.+)", conf)
    playlist = pl[1].strip() if pl and "<" not in pl[1] else ""
    return {"playlist": playlist, "quando": quando, "titulo": titulo, "descricao": descricao, "tags": tags, "categoria": categoria,
            "comentario": comentario, "infantil": "NÃO é conteúdo para crianças" not in conf,
            "sintetico": not re.search(r"sintético:\s*NÃO", conf)}


def problemas(dados, mp4, txt, canal):
    p = []
    if not mp4.exists():
        p.append("MP4 não existe")
    if not dados["quando"]:
        p.append('sem data em "Postar em:"')
    elif dados["quando"] < datetime.now(BRT) + timedelta(minutes=30):
        p.append(f"data já passou ou está a menos de 30 min ({dados['quando']:%d/%m %H:%M}): poste à mão")
    if not dados["titulo"] or len(dados["titulo"]) > 100:
        p.append(f"título vazio ou com mais de 100 caracteres ({len(dados['titulo'])})")
    if re.search(r"[<>]", dados["titulo"] + dados["descricao"]):
        p.append("título ou descrição com < ou > (o YouTube recusa; campo do modelo sem preencher?)")
    if len(dados["descricao"].encode("utf-8")) > 5000:
        p.append("descrição com mais de 5000 bytes")
    if sum(len(x) + 1 for x in dados["tags"]) > 500:
        p.append("tags passam de 500 caracteres")
    if dados["infantil"]:
        p.append('o .txt não diz "NÃO é conteúdo para crianças": confira antes')
    py = sys.executable
    r = subprocess.run(["node", str(RAIZ / "canais" / "scripts" / "conferir-txt.mjs"), str(txt)], capture_output=True, text=True, encoding="utf-8")
    if not r.stdout.strip().startswith("ok"):
        p.append("conferir-txt reprovou o .txt")
    if mp4.exists():
        r = subprocess.run([py, "-I", str(RAIZ / "canais" / "scripts" / "medir_video.py"), str(mp4), "--conferir", *PERFIL[canal]],
                           capture_output=True, text=True, encoding="utf-8", errors="replace")
        if r.returncode != 0:
            p.append("medidor reprovou o vídeo: " + (r.stdout.strip().splitlines() or ["?"])[-1])
    return p


# ------------------------------------------------------------------ fila (git)
def prontos():
    """Temas 'pronto' de cada canal (CANAIS) que têm .txt em videos-prontos."""
    out = []
    for canal in CANAIS:
        temas = ler_json(RAIZ / "canais" / canal / "temas" / "temas.json", [])
        for t in temas:
            if t.get("status") != "pronto":
                continue
            txt = RAIZ / "videos-prontos" / canal / f"{t['slug']}.txt"
            if txt.exists():
                out.append((canal, t["slug"], txt, txt.with_suffix(".mp4")))
    return out


def marcar_fila(canal, slug, quando, link):
    args = ["node", "scripts/fila.mjs"] + ([CANAIS[canal]] if CANAIS[canal] else []) + [
        "marcar", slug, "agendado", "--agendado", quando.isoformat(), "--youtube", link]
    subprocess.run(args, cwd=RAIZ / "canais", capture_output=True, text=True, encoding="utf-8")


def anotar_link(txt, quando, link):
    t = txt.read_text(encoding="utf-8")
    t = re.sub(r"\[ \] YouTube programado e hora conferida\s+Link: _+",
               f"[x] YouTube programado pelo agente para {quando:%d/%m %H:%M}   Link: {link}", t)
    txt.write_text(t, encoding="utf-8")


def enviar_git(arquivos_canais, arquivos_raiz, msg):
    for repo, arqs in ((RAIZ / "canais", arquivos_canais), (RAIZ, arquivos_raiz)):
        if not arqs:
            continue
        g = lambda *a: subprocess.run(["git", "-C", str(repo), *a], capture_output=True, text=True, encoding="utf-8")
        g("add", *arqs)
        g("commit", "-q", "-m", msg, "-m", "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>")
        g("pull", "-q", "--rebase", "--autostash")
        g("push", "-q")


# ------------------------------------------------------------------ YouTube
def youtube():
    try:
        from google.auth.transport.requests import Request
        from google.oauth2.credentials import Credentials
        from google_auth_oauthlib.flow import InstalledAppFlow
        from googleapiclient.discovery import build
    except ImportError:
        sys.exit(f'Faltam as bibliotecas do Google. Rode o instalar.ps1 (ou: "{sys.executable}" -m pip install google-api-python-client google-auth-oauthlib)')
    cred = Credentials.from_authorized_user_file(str(TOKEN)) if TOKEN.exists() else None
    if cred and not cred.has_scopes(ESCOPOS):
        cred = None
    if cred and cred.expired and cred.refresh_token:
        try:
            cred.refresh(Request())
        except Exception:
            cred = None
    if not cred or not cred.valid:
        if not SEGREDO.exists():
            sys.exit(f"NAO_AUTORIZADO: falta o client_secret.json em {DADOS} (passo a passo: canais/producao/POSTAGEM-YOUTUBE.md).")
        if os.environ.get("ESTUDIO_AGENTE"):
            sys.exit("NAO_AUTORIZADO: a autorização venceu. Abra Agente diario.bat e escolha Y (autorizar o YouTube).")
        cred = InstalledAppFlow.from_client_secrets_file(str(SEGREDO), ESCOPOS).run_local_server(port=0)
    DADOS.mkdir(parents=True, exist_ok=True)
    TOKEN.write_text(cred.to_json(), encoding="utf-8")
    return build("youtube", "v3", credentials=cred)


def meu_canal(yt):
    it = yt.channels().list(part="snippet", mine=True).execute().get("items", [])
    return (it[0]["id"], it[0]["snippet"]["title"]) if it else ("", "")


def cmd_autorizar():
    yt = youtube()
    cid, nome = meu_canal(yt)
    conf = ler_json(CONF, {})
    conf.update(canal_id=cid, canal_nome=nome)
    gravar_json(CONF, conf)
    log(f"autorizado no canal: {nome} ({cid}). Confira que é o Akylla Studio; se não for, apague {TOKEN} e autorize de novo.")


def cmd_enviar(real):
    conf, env = ler_json(CONF, {}), ler_json(ENVIADOS, {})
    if conf.get("travado"):
        sys.exit(f"PARADO: {conf['travado']} Veja canais/producao/POSTAGEM-YOUTUBE.md (auditoria do Google).")
    fila = [x for x in prontos() if x[1] not in env]
    if not fila:
        print("Nada para enviar: nenhum vídeo 'pronto' com .txt que ainda não foi para o YouTube.")
        return
    yt = None
    if real:
        yt = youtube()
        cid, nome = meu_canal(yt)
        if not conf.get("canal_id"):
            sys.exit("Rode 'autorizar' primeiro (ele grava qual é o canal do Akylla).")
        if cid != conf["canal_id"]:
            sys.exit(f"Bloqueado: a autorização é do canal {nome} ({cid}), não do Akylla ({conf.get('canal_nome')}).")
        from googleapiclient.errors import HttpError
        from googleapiclient.http import MediaFileUpload
    feitos = 0
    for canal, slug, txt, mp4 in sorted(fila, key=lambda x: ler_txt(x[2])["quando"] or datetime.max.replace(tzinfo=BRT)):
        d = ler_txt(txt)
        p = problemas(d, mp4, txt, canal)
        if p:
            log(f"PULADO {canal}/{slug}: " + "; ".join(p))
            continue
        corpo = {"snippet": {"title": d["titulo"], "description": d["descricao"], "tags": d["tags"], "categoryId": d["categoria"],
                             "defaultLanguage": "pt-BR", "defaultAudioLanguage": "pt-BR"},
                 "status": {"privacyStatus": "private", "publishAt": d["quando"].astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%S.000Z"),
                            "selfDeclaredMadeForKids": False, "containsSyntheticMedia": d["sintetico"],
                            "embeddable": True, "publicStatsViewable": True, "license": "youtube"}}
        if not real:
            print(f"\n[TESTE] {canal}/{slug}  (publica {d['quando']:%d/%m %H:%M})")
            print(f"  Título ....: {d['titulo']}")
            print(f"  Descrição .: {d['descricao'][:160].replace(chr(10), ' / ')}{'…' if len(d['descricao']) > 160 else ''}")
            print(f"  Tags ......: {len(d['tags'])} ({sum(len(x) + 1 for x in d['tags'])} caracteres)")
            print(f"  Categoria .: {d['categoria']}  |  idioma pt-BR  |  para crianças: não  |  sintético: {'sim' if d['sintetico'] else 'não'}")
            print(f"  Comentário : {d['comentario'] or '(nenhum)'}  (vai quando ficar público; fixar é à mão)")
            print(f"  Playlist ..: {d['playlist'] or '(nenhuma)'}  |  legenda .srt: {'sim' if mp4.with_suffix('.srt').exists() else 'não'}")
            continue
        if feitos >= ENVIOS_POR_DIA:
            log(f"Limite de {ENVIOS_POR_DIA} envios por dia: o resto vai na próxima vez.")
            break
        try:
            r = yt.videos().insert(part="snippet,status", body=corpo, media_body=MediaFileUpload(
                str(mp4), mimetype="video/mp4", chunksize=-1, resumable=True)).execute()
        except HttpError as e:
            if "containsSyntheticMedia" in str(e):  # campo novo recusado: manda sem ele
                corpo["status"].pop("containsSyntheticMedia")
                r = yt.videos().insert(part="snippet,status", body=corpo, media_body=MediaFileUpload(
                    str(mp4), mimetype="video/mp4", chunksize=-1, resumable=True)).execute()
            else:
                log(f"ERRO ao enviar {canal}/{slug}: {e}")
                if "quota" in str(e).lower() or "uploadLimitExceeded" in str(e):
                    break
                continue
        vid = r["id"]
        link = f"https://youtube.com/shorts/{vid}"
        st = r.get("status", {})
        env[slug] = {"canal": canal, "video_id": vid, "link": link, "quando": d["quando"].isoformat(), "comentario": d["comentario"],
                     "comentado": False, "enviado_em": datetime.now(BRT).isoformat()}
        gravar_json(ENVIADOS, env)  # grava a cada envio: se cair no meio, nunca sobe o mesmo de novo
        anotar_link(txt, d["quando"], link)
        marcar_fila(canal, slug, d["quando"], link)
        enviar_git([f"{canal}/temas/temas.json"], [f"videos-prontos/{canal}/{slug}.txt"], f"YouTube: {canal}/{slug} agendado para {d['quando']:%d/%m %H:%M} ({link})")
        feitos += 1
        log(f"AGENDADO {canal}/{slug} -> {link} (publica {d['quando']:%d/%m %H:%M})")
        extras(yt, conf, vid, d["playlist"], mp4.with_suffix(".srt"), slug)
        if st.get("privacyStatus") == "private" and not st.get("publishAt"):
            # projeto sem auditoria do Google: o YouTube trava o vídeo em privado e descarta a data
            conf["travado"] = f"o YouTube travou {slug} em privado (projeto da API sem auditoria) em {datetime.now(BRT):%d/%m %H:%M}."
            gravar_json(CONF, conf)
            log("TRAVADO: " + conf["travado"] + " Parei a postagem automática.")
            break
    if not real:
        print("\nIsso foi um TESTE: nada foi enviado. Para enviar de verdade: enviar --real")


def playlist_id(yt, conf, nome):
    """Id da playlist com esse nome no canal (guardado no config.json); cria pública se não existir."""
    cache = conf.setdefault("playlists", {})
    if nome in cache:
        return cache[nome]
    pedido = yt.playlists().list(part="snippet", mine=True, maxResults=50)
    while pedido:
        r = pedido.execute()
        for it in r.get("items", []):
            cache[it["snippet"]["title"]] = it["id"]
        pedido = yt.playlists().list_next(pedido, r)
    if nome not in cache:
        r = yt.playlists().insert(part="snippet,status", body={"snippet": {"title": nome, "defaultLanguage": "pt-BR"},
                                                                 "status": {"privacyStatus": "public"}}).execute()
        cache[nome] = r["id"]
        log(f"playlist criada: {nome}")
    gravar_json(CONF, conf)
    return cache[nome]


def extras(yt, conf, vid, playlist, srt, slug):
    """Playlist da série e legenda .srt. Se algo falhar o vídeo já está agendado: só avisa no log."""
    from googleapiclient.http import MediaFileUpload
    if playlist:
        try:
            yt.playlistItems().insert(part="snippet", body={"snippet": {"playlistId": playlist_id(yt, conf, playlist),
                                                                        "resourceId": {"kind": "youtube#video", "videoId": vid}}}).execute()
            log(f"   playlist: {playlist}")
        except Exception as e:
            log(f"   não deu para pôr {slug} na playlist {playlist}: {e}")
    if srt.exists():
        try:
            yt.captions().insert(part="snippet", body={"snippet": {"videoId": vid, "language": "pt-BR", "name": "Português"}},
                                 media_body=MediaFileUpload(str(srt), mimetype="application/octet-stream")).execute()
            log("   legenda .srt enviada")
        except Exception as e:
            log(f"   não deu para enviar a legenda de {slug}: {e}")


def cmd_conferir():
    env, conf = ler_json(ENVIADOS, {}), ler_json(CONF, {})
    if not env:
        print("Nenhum vídeo enviado pelo agente ainda.")
        return
    yt = youtube()
    ids = {v["video_id"]: k for k, v in env.items()}
    agora = datetime.now(BRT)
    for k in range(0, len(ids), 50):
        lote = list(ids)[k:k + 50]
        for v in yt.videos().list(part="status,statistics", id=",".join(lote)).execute().get("items", []):
            slug = ids[v["id"]]
            e, s = env[slug], v["status"]
            quando = datetime.fromisoformat(e["quando"])
            views = v.get("statistics", {}).get("viewCount", "0")
            alerta = s.get("rejectionReason") or s.get("failureReason") or ""
            if s["privacyStatus"] == "private" and agora > quando + timedelta(minutes=20):
                conf["travado"] = f"{slug} passou da hora ({quando:%d/%m %H:%M}) e continua privado: provável trava do projeto sem auditoria."
                alerta = "TRAVADO EM PRIVADO"
            if s["privacyStatus"] == "public" and e.get("comentario") and not e.get("comentado"):
                try:
                    yt.commentThreads().insert(part="snippet", body={"snippet": {"videoId": v["id"], "topLevelComment": {
                        "snippet": {"textOriginal": e["comentario"]}}}}).execute()
                    e["comentado"] = True
                    log(f"COMENTADO {slug}: {e['comentario']} (fixe no celular)")
                except Exception as erro:  # comentários desligados, etc.: só avisa
                    log(f"não deu para comentar {slug}: {erro}")
            print(f"{s['privacyStatus']:<8} {views:>6} views  {slug}  {e['link']}  {'!! ' + alerta if alerta else ''}")
    gravar_json(ENVIADOS, env)
    if conf.get("travado"):
        gravar_json(CONF, conf)
        log("ATENÇÃO: " + conf["travado"] + " A postagem automática ficou parada (veja POSTAGEM-YOUTUBE.md).")


def main():
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    a = sys.argv[1:]
    if not a or a[0] not in ("autorizar", "enviar", "conferir"):
        sys.exit(__doc__)
    if a[0] == "autorizar":
        cmd_autorizar()
    elif a[0] == "enviar":
        cmd_enviar("--real" in a)
    else:
        cmd_conferir()


if __name__ == "__main__":
    main()
