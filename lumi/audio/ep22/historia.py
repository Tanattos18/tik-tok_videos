"""Episódio 22 (série bíblica "Lumi na Bíblia"): "Jesus Acalma a Tempestade" (Marcos 4:35-41, versão ACF).
A Eloá tem medo de trovão numa tempestade no quintal. A Lumi abre a Bíblia, acende a lanterna (Salmo 119:105) e a turma, de colete
salva-vidas, vê a cena de um barquinho ao lado do barco de Jesus: o temporal, os discípulos com medo e Jesus mandando o mar se aquietar.
A turma só observa; Jesus fala (voz "A"), sem mexer na história. Versículo da Lumi: "Em paz me deito e logo pego no sono" (Salmo 4:8).
O src/ep22/tempo.ts usa os índices das falas: ao acrescentar, ponha no fim da cena."""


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
    "L": ("francisca", "+2%", 1.10),  # Lumi (16/11/2026: escolha do usuário; não usar a Thalita)
    "E": ("francisca", "+4%", 1.2),   # Eloá, 7 anos
    "M": ("antonio", "+2%", 1.2),     # Miguel, 9 anos
    "A": ("antonio", "-6%", 0.9),     # Jesus (só a voz: fala só o que está em Marcos 4)
}

ROTEIRO = [
    ("musica", "abertura"),
    ("casa", [
        ("N", "Numa tarde de chuva forte, a turma brincava de marinheiro no quintal, de colete salva-vidas."),
        ("E", "Ai! Foi um trovão! Eu tenho medo de tempestade!"),
        ("M", "Calma, Eloá! Foi só um barulhinho lá longe."),
        ("L", "Gente... a Eloá está com medo."),
        ("E", "Quando troveja de noite, eu nem consigo dormir!"),
        ("L", "Eu sei. Hoje eu vou mostrar uma tempestade que terminou em paz."),
        ("M", "Uma tempestade que terminou em paz? Onde, Lumi?"),
        ("L", "Na Bíblia! Vamos ver o que aconteceu com Jesus e os amigos dele num barco."),
        ("E", "Uau! Eu vou entrar num barco? Ainda bem que eu já estou de colete salva-vidas!"),
        ("L", "Isso mesmo! Mas lá a gente só olha, sem mexer em nada."),
        ("N", "A Lumi abriu a Bíblia no livro de Marcos, capítulo quatro, e acendeu a sua lanterna em cima da página."),
        ("L", "A Bíblia diz: lâmpada para os meus pés é a tua palavra. Segura firme, turma!"),
        ("N", "A luz ficou forte, cada vez mais forte... e a turma foi parar dentro da história!"),
    ]),
    ("mar1", [
        ("E", "Olha! A gente está num barquinho, bem pertinho do barco de Jesus!"),
        ("N", "Naquele dia, sendo já tarde, Jesus tinha ensinado a muita gente à beira do mar. Então ele disse aos discípulos:"),
        ("A", "Passemos para o outro lado."),
        ("N", "E eles, deixando a multidão, o levaram consigo, assim como estava, no barco; e havia também com ele outros barquinhos."),
        ("M", "Outros barquinhos! Igual ao nosso!"),
        ("L", "Psiu! Vamos só observar, turma."),
        ("N", "O barco foi se afastando da praia, e o céu foi ficando cada vez mais escuro."),
        ("E", "Está tudo tão quietinho... só se ouve a água batendo."),
        ("N", "Mas, de repente, o vento começou a soprar."),
    ]),
    ("mar2", [
        ("N", "E levantou-se grande temporal de vento, e subiam as ondas por cima do barco, de maneira que já se enchia."),
        ("E", "Ai, ai, ai! As ondas estão enormes!"),
        ("M", "O nosso barquinho está balançando muito!"),
        ("L", "Calma, turma! Segura firme!"),
        ("N", "E Jesus estava na popa, dormindo sobre uma almofada."),
        ("E", "Jesus está dormindo, no meio da tempestade?"),
        ("N", "Os discípulos despertaram Jesus, dizendo: Mestre, não se te dá que pereçamos?"),
        ("L", "Eles estão com muito medo. Vamos ver o que Jesus vai fazer."),
        ("N", "E ele, despertando, repreendeu o vento, e disse ao mar:"),
        ("A", "Cala-te, aquieta-te."),
    ]),
    ("mar3", [
        ("N", "E o vento se aquietou, e houve grande bonança."),
        ("E", "O vento parou! E o mar ficou paradinho, igual a um espelho!"),
        ("M", "Só com a voz dele! Eu nem acredito!"),
        ("N", "E Jesus disse aos discípulos:"),
        ("A", "Por que estais tão temerosos? Como não tendes fé?"),
        ("N", "E sentiram um grande temor, e diziam uns aos outros: Mas quem é este, que até o vento e o mar lhe obedecem?"),
        ("L", "O vento e o mar obedecem a Jesus! Ele cuida da gente em qualquer tempestade."),
        ("E", "Então Jesus cuida de mim também quando troveja?"),
        ("L", "Cuida sim, Eloá. Hora de voltar para casa, turma!"),
    ]),
    ("volta", [
        ("N", "E a luz da lanterna trouxe a turma de volta para o quintal."),
        ("E", "Lumi... Jesus mandou o mar ficar calminho!"),
        ("M", "E olha lá fora: a chuva já está bem fraquinha."),
        ("N", "O trovão só roncava de muito longe, e o sol já espiava por entre as nuvens."),
        ("L", "Quando a gente sente medo, pode falar com Jesus. Ele escuta a gente."),
        ("E", "Hoje de noite eu vou dormir tranquila!"),
        ("N", "É hora do Versículo da Lumi! Vamos repetir juntos?"),
        ("L", "Em paz me deito e logo pego no sono. Salmo quatro, versículo oito."),
        ("E", "Em paz me deito e logo pego no sono!"),
        ("M", "Em paz me deito e logo pego no sono!"),
        ("N", "Jesus tem poder sobre o vento e sobre o mar, e cuida de cada um de nós."),
        ("E", "Agora, vamos cantar o louvor da tempestade acalmada!"),
    ]),
    ("musica", "final"),
    ("tchau", [
        ("L", "Até logo, turminha! Gostou de ver Jesus acalmar a tempestade com a gente?"),
        ("E", "E não esquece: quando tiver medo, fale com Jesus!"),
        ("M", "E na próxima história da Bíblia, você vem com a gente!"),
        ("L", "Até a próxima história!"),
    ]),
]

# (tipo, cena, índice da fala, atraso, ganho[, "fim"]). Amostras reais CC0 (Openverse) em canais/sons/biblioteca.
EFEITOS = [
    ("chuva", "casa", 0, 0.0, 0.5),
    ("trovao", "casa", 1, 0.0, 0.8),
    ("subida", "casa", 12, 0.2, 0.6),
    ("pisca", "casa", 11, 0.4, 0.5),
    ("som:ondas:8", "mar1", 0, 0.0, 0.3),
    ("som:gaivotas:5", "mar1", 3, 0.2, 0.25),
    ("vento", "mar1", 8, 0.8, 0.5),
    ("vento", "mar2", 0, 0.0, 0.8),
    ("chuva", "mar2", 0, 0.0, 0.6),
    ("trovao", "mar2", 0, 1.0, 0.7),
    ("som:ondas:9", "mar2", 2, 0.0, 0.5),
    ("trovao", "mar2", 5, 0.5, 0.6),
    ("vento", "mar2", 7, 0.5, 0.6),
    ("pisca", "mar2", 9, 0.5, 0.5),
    ("subida", "mar2", 9, 0.4, 0.5),
    ("som:ondas:6", "mar3", 1, 0.2, 0.2),
    ("som:gaivotas:5", "mar3", 6, 0.2, 0.25),
    ("pega", "volta", 5, 0.3, 0.5),
]
PAUSAS = {("mar2", 9): 1.2, ("mar2", 8): 0.5, ("mar3", 0): 1.6, ("mar3", 4): 0.5, ("casa", 12): 1.2, ("mar2", 0): 0.8, ("mar1", 8): 0.6, ("casa", 1): 0.4}

BPM = 116
TEMPESTADE = letra("""
Ei, turminha! Vem cantar!
Jesus acalma o mar! Mar! Mar!
Mão pra cima, vem cantar! Uô, uô!
Vento forte, onda grande, ele fala e tudo passa!
Bate palma, bate o pé! Aleluia!
A tempestade veio e o barquinho balançou
Mas Jesus estava ali e o mar escutou
Cala-te, aquieta-te, ele disse com amor
E o vento se calou, veio a paz do Senhor
Jesus acalma o mar! Mar! Mar!
Mão pra cima, vem cantar! Uô, uô!
Vento forte, onda grande, ele fala e tudo passa!
Bate palma, bate o pé! Aleluia!
Jesus acalma o mar! Aleluia! Êêê!
""")
MUSICAS = {
    # A abertura usa só o começo (intro + 1º refrão); a final é a música inteira
    "abertura": {"letra": TEMPESTADE, "compassos": 14, "abre": 2, "duracao": 40.0, "arquivo": "tempestade"},
    "final": {"letra": TEMPESTADE, "compassos": 14, "abre": 2, "duracao": 88.0, "arquivo": "tempestade"},
}
ACORDES = {}
