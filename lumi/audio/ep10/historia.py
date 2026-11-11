"""Episódio 10: "Cadê a Mamãe do Pintinho?" (quarta: bichos e natureza). Na fazenda, um pintinho perdido;
a Lumi corre até a vaca, a Eloá canta alto e acorda o porquinho, o Miguel percebe que a mamãe faz "có, có, có"
mas tem vergonha de imitar; juntos chamam e a galinha aparece com os irmãozinhos.
Lumi ensina: Cow, Pig, Chicken. O src/ep10/tempo.ts usa os índices das falas."""


def letra(texto):
    """Transforma versos em (palavra, batida, duração, nota). Cada verso começa em múltiplo de 8 batidas."""
    saida = []
    for i, verso in enumerate(texto.strip().splitlines()):
        palavras = [p.strip(",.!?:") for p in verso.split()]
        for j, p in enumerate(palavras):
            saida.append((p, 8 * i + j * 6 / len(palavras), 1, 60))
    return saida


VOZES = {
    "N": ("francisca", "-4%", 1.0),   # narradora
    "L": ("thalita", "+0%", 1.14),    # Lumi
    "E": ("francisca", "+4%", 1.2),   # Eloá, 7 anos
    "M": ("antonio", "+2%", 1.2),     # Miguel, 9 anos
}

ROTEIRO = [
    ("musica", "fazenda"),
    ("descoberta", [
        ("N", "Numa manhã bem fresquinha, a turma foi passear na fazenda."),
        ("E", "Que lugar lindo! Olha o celeiro vermelho, e a cerca de madeira!"),
        ("M", "Aqui tem um monte de bichos. Dá pra ouvir de longe."),
        ("L", "Psiu! Escutem... Vocês ouviram isso?"),
        ("N", "No meio da grama, alguém fazia um barulhinho bem fininho. Piu, piu, piu!"),
        ("E", "Olha ali! Um pintinho amarelinho! Que fofo!"),
        ("M", "Ele está sozinho... e parece assustado."),
        ("L", "Oi, pintinho! Cadê a sua mamãe?"),
        ("N", "O pintinho só piava. Piu, piu! Ele tinha se perdido da mamãe."),
        ("E", "Coitadinho! A gente precisa ajudar!"),
        ("M", "Mas a fazenda é muito grande. Onde será que ela está?"),
        ("L", "Vamos descobrir!"),
        ("N", "E a turma começou a procurar a mamãe do pintinho."),
    ]),
    ("tentativas", [
        ("L", "Já sei! A mamãe dele é aquela ali, bem grandona! Vem, pintinho, rapidinho!"),
        ("N", "A Lumi saiu correndo com o pintinho até o bicho grandão, de manchas pretas."),
        ("L", "Com licença! Você é a mamãe desse pintinho?"),
        ("N", "E o bicho grandão respondeu: Muuu!"),
        ("E", "Ha, ha! Lumi, isso é uma vaca! Vaca faz muuu!"),
        ("L", "Cow! Cow quer dizer vaca!"),
        ("E", "Cow!"),
        ("M", "Cow!"),
        ("L", "Ih... Fui apressada de novo. A vaca não é a mamãe do pintinho."),
        ("E", "Tive uma ideia! Eu vou cantar bem alto, do meu jeito, e a mamãe vai escutar!"),
        ("N", "A Eloá encheu o peito e cantou com toda a força. Lá, lá, lá, mamãe, cadê você?"),
        ("N", "Mas quem acordou foi alguém que estava dormindo na lama."),
        ("N", "Oinc, oinc! Era um porquinho cor de rosa, todo sujinho!"),
        ("E", "Ah, não! Eu acordei o porquinho. E ele também não é a mamãe."),
        ("L", "Pig! Pig quer dizer porco!"),
        ("E", "Pig!"),
        ("M", "Pig!"),
        ("E", "Eu cantei do meu jeito e não perguntei pra ninguém como chamar a mamãe."),
        ("N", "O Miguel estava quietinho, olhando o pintinho com atenção."),
        ("L", "Miguel, você está pensando em alguma coisa?"),
        ("M", "É que... o pintinho faz piu, piu. Então a mamãe dele... deve ser uma galinha."),
        ("E", "E a galinha faz có, có, có! Fala mais alto, Miguel, essa ideia é ótima!"),
        ("M", "Mas... imitar a galinha na frente de todo mundo me dá vergonha."),
    ]),
    ("juntos", [
        ("L", "Então a gente imita junto com você! Ninguém fica sozinho!"),
        ("E", "E eu ajudo a cantar no tom da galinha!"),
        ("M", "Tá bom! Mas primeiro... deixa que eu construo!"),
        ("N", "O Miguel juntou uns bloquinhos de palha e construiu um ninho bem quentinho para o pintinho."),
        ("E", "E eu enfeito o ninho com flores! Ficou lindo!"),
        ("L", "Agora, todo mundo junto, bem alto! Um, dois, três!"),
        ("M", "Có, có, có! Có, có, có!"),
        ("E", "Có, có, có!"),
        ("L", "Có, có, có!"),
        ("N", "E, lá de dentro do galinheiro, alguém respondeu. Có, có, có!"),
        ("N", "Era a mamãe galinha! Ela veio correndo, batendo as asas!"),
        ("E", "É ela! É a mamãe do pintinho!"),
        ("L", "Chicken! Chicken quer dizer galinha!"),
        ("E", "Chicken!"),
        ("M", "Chicken!"),
        ("N", "O pintinho correu para debaixo da asa da mamãe. E não estava sozinho: atrás dela vinham os irmãozinhos!"),
        ("L", "Vamos contar os pintinhos? Um! Dois! Três!"),
        ("E", "Três pintinhos! Agora a família está completa!"),
        ("N", "E bem nessa hora, quem apareceu pulando no ninho? O Bubu! Croac!"),
        ("M", "Ha, ha! Bubu, você não é pintinho! Sapo faz croac!"),
        ("M", "Sabe... eu fiquei com vergonha, mas valeu a pena falar alto."),
        ("L", "Sozinho, ninguém achou a mamãe. Mas juntos, a gente conseguiu!"),
        ("N", "Cada bicho tem o seu jeitinho de falar. E a mamãe sempre reconhece a voz do seu filhote."),
        ("E", "Agora, vamos dançar a música dos bichos!"),
    ]),
    ("musica", "final"),
    ("tchau", [
        ("L", "Até logo, turminha! Agora é a sua vez: como faz a vaca?"),
        ("E", "E o porquinho?"),
        ("M", "E a galinha? Có, có, có!"),
        ("L", "Cow, pig, chicken! Até a próxima aventura!"),
    ]),
]

# (tipo, cena, índice da fala, atraso, ganho). Amostras reais CC0 (Openverse) entram em SONS, abaixo.
# Com "fim", o som real entra depois da fala (a narradora diz a onomatopeia e o bicho responde).
EFEITOS = [
    ("som:pintinhos-piu:2.6", "descoberta", 4, 0.1, 0.45, "fim"),
    ("pega", "descoberta", 5, 0.2, 0.6),
    ("som:vaca-muu:3", "tentativas", 3, 0.1, 0.9, "fim"),
    ("som:porco-oinc", "tentativas", 12, 0.1, 0.8, "fim"),
    ("pisca", "juntos", 3, 1.5, 0.5),
    ("som:galinha-co", "juntos", 9, 0.1, 0.85, "fim"),
    ("pega", "juntos", 10, 0.4, 0.7),
    ("som:pintinhos-piu:2.6", "juntos", 15, 0.1, 0.45, "fim"),
    ("som:sapo-croac", "juntos", 18, 0.1, 0.7, "fim"),
]
# Segundos a mais depois da fala, para o som real caber antes da próxima
PAUSAS = {("descoberta", 4): 2.2, ("tentativas", 3): 2.8, ("tentativas", 12): 1.0, ("juntos", 9): 0.9, ("juntos", 15): 2.2, ("juntos", 18): 1.6}

BPM = 120
FAZENDA = letra("""
Ei, turminha! Que bicho é esse?
A vaca faz muuu! Muuu!
O porquinho faz oinc, oinc!
A galinha bate a asa: có, có, có!
Cow, pig, chicken! Olé!
Piu, piu, piu, quem é que chora?
É o pintinho, sem a mamãe agora
Bate palma, chama junto comigo
Vem, mamãe, que eu tô aqui, amigo!
A vaca faz muuu! Muuu!
O porquinho faz oinc, oinc!
A galinha bate a asa: có, có, có!
Cow, pig, chicken! Olé!
Achou a mamãe! Êêê!
""")
MUSICAS = {
    "fazenda": {"letra": FAZENDA, "compassos": 14, "abre": 2, "duracao": 85.0, "arquivo": "fazenda"},
    "final": {"letra": FAZENDA, "compassos": 14, "abre": 2, "duracao": 85.0, "arquivo": "fazenda"},
}
ACORDES = {}
