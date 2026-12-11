"""Episódio 23 (série bíblica "Lumi na Bíblia"): "Cinco Pães e Dois Peixinhos" (João 6:1-14, versão ACF).
O Miguel não quer dividir o lanche do piquenique com a Eloá. A Lumi abre a Bíblia, acende a lanterna (Salmo 119:105) e a turma, de chapéu
de piquenique e cesta, vê do alto do monte, bem pertinho de Jesus, a multidão com fome, o rapaz que oferece cinco pães e dois peixinhos,
Jesus dando graças e repartindo, todos comendo e os doze cestos que sobram. A turma só observa; Jesus fala (voz "A").
Versículo da Lumi: "Deus ama quem dá com alegria" (2 Coríntios 9:7).
O src/ep23/tempo.ts usa os índices das falas: ao acrescentar, ponha no fim da cena."""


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
    "A": ("antonio", "-6%", 0.9),     # Jesus (só a voz: fala só o que está em João 6)
}

ROTEIRO = [
    ("musica", "abertura"),
    ("casa", [
        ("N", "Numa tarde de sol, a turma fez um piquenique no quintal, cada um de chapéu e com a sua cesta."),
        ("E", "Miguel, eu esqueci o meu lanche em casa. Você divide um pouquinho comigo?"),
        ("M", "Não! É o meu lanche, e eu estou com muita fome!"),
        ("E", "Só um pedacinho..."),
        ("M", "Não quero dividir! Cada um cuida do seu!"),
        ("L", "Gente... eu vou mostrar uma história sobre um lanche pequenininho que alimentou muita gente."),
        ("M", "Um lanche pequenininho que alimentou muita gente? Onde, Lumi?"),
        ("L", "Na Bíblia! Vamos ver o que aconteceu com Jesus e um rapaz que tinha cinco pães e dois peixinhos."),
        ("E", "Uau! Eu vou! E já estou de chapéu e com a minha cesta!"),
        ("L", "Isso mesmo! Mas lá a gente só olha, sem mexer em nada."),
        ("N", "A Lumi abriu a Bíblia no livro de João, capítulo seis, e acendeu a sua lanterna em cima da página."),
        ("L", "A Bíblia diz: lâmpada para os meus pés é a tua palavra. Segura firme, turma!"),
        ("N", "A luz ficou forte, cada vez mais forte... e a turma foi parar dentro da história!"),
    ]),
    ("c1", [
        ("E", "Olha quanta gente! A gente está num morro bem verdinho, bem pertinho do mar da Galileia!"),
        ("N", "Depois disto, Jesus partiu para o outro lado do mar da Galileia. E grande multidão o seguia, porque via os sinais que ele fazia."),
        ("N", "E Jesus subiu ao monte, e assentou-se ali com os seus discípulos."),
        ("M", "Tem muita, muita gente chegando!"),
        ("L", "Psiu! Vamos só observar, turma."),
        ("N", "Então Jesus, levantando os olhos, e vendo que uma grande multidão vinha ter com ele, disse a Filipe:"),
        ("A", "Onde compraremos pão, para estes comerem?"),
        ("N", "Filipe respondeu: Duzentos dinheiros de pão não lhes bastarão, para que cada um deles tome um pouco."),
        ("E", "Eita! É muita gente e quase nada de comida!"),
        ("N", "E um dos seus discípulos, André, irmão de Simão Pedro, disse: Está aqui um rapaz que tem cinco pães de cevada e dois peixinhos; mas que é isto para tantos?"),
        ("M", "Só cinco pãezinhos e dois peixinhos? É o lanche de um menino, igual ao meu!"),
    ]),
    ("c2", [
        ("N", "E disse Jesus:"),
        ("A", "Mandai assentar os homens."),
        ("N", "E havia muita relva naquele lugar. Assentaram-se, pois, os homens, em número de quase cinco mil."),
        ("E", "Todo mundo sentou na grama, igualzinho ao nosso piquenique!"),
        ("N", "E Jesus tomou os pães e, havendo dado graças, repartiu-os pelos discípulos."),
        ("M", "O rapaz deu o lanche inteirinho! Sem guardar nada!"),
        ("N", "E os discípulos repartiram pelos que estavam assentados; e igualmente também dos peixes, quanto eles queriam."),
        ("E", "Tem pão, e mais pão, e mais pão! Todo mundo está comendo!"),
        ("L", "Olha como o lanche vai passando de mão em mão!"),
        ("N", "E, quando estavam saciados, disse aos seus discípulos:"),
        ("A", "Recolhei os pedaços que sobejaram, para que nada se perca."),
    ]),
    ("c3", [
        ("N", "Recolheram-nos, pois, e encheram doze cestos de pedaços dos cinco pães de cevada, que sobejaram aos que haviam comido."),
        ("E", "Doze cestos cheinhos! Sobrou pão!"),
        ("M", "Do lanche de um menino! Eu nem acredito!"),
        ("N", "Vendo, pois, aqueles homens o milagre que Jesus tinha feito, diziam: Este é verdadeiramente o Profeta que devia vir ao mundo."),
        ("L", "Jesus alimentou todo mundo, a partir do lanche de um rapaz."),
        ("M", "Hum... eu acho que fui um pouquinho egoísta com a Eloá."),
        ("L", "Então vamos voltar para casa, turma!"),
    ]),
    ("volta", [
        ("N", "E a luz da lanterna trouxe a turma de volta para o quintal."),
        ("M", "Eloá, desculpa! Toma, vamos dividir o meu lanche!"),
        ("E", "Oba! Obrigada, Miguel! Fica bem mais gostoso quando a gente divide!"),
        ("N", "O Miguel partiu o pão ao meio, e a Eloá abriu um sorriso de orelha a orelha."),
        ("L", "Quando a gente reparte com carinho, todo mundo fica feliz."),
        ("N", "É hora do Versículo da Lumi! Vamos repetir juntos?"),
        ("L", "Deus ama quem dá com alegria. Segunda Coríntios nove, versículo sete."),
        ("E", "Deus ama quem dá com alegria!"),
        ("M", "Deus ama quem dá com alegria!"),
        ("N", "Jesus gosta de ver a gente repartindo com alegria e com carinho."),
        ("E", "Agora, vamos cantar o louvor dos cinco pães!"),
    ]),
    ("musica", "final"),
    ("tchau", [
        ("L", "Até logo, turminha! Gostou de ver Jesus alimentar tanta gente com a gente?"),
        ("E", "E não esquece: dividir com alegria deixa o coração cheinho!"),
        ("M", "E na próxima história da Bíblia, você vem com a gente!"),
        ("L", "Até a próxima história!"),
    ]),
]

# (tipo, cena, índice da fala, atraso, ganho[, "fim"]). Amostras reais CC0 (Openverse) em canais/sons/biblioteca.
EFEITOS = [
    ("subida", "casa", 12, 0.2, 0.6),
    ("pisca", "casa", 11, 0.4, 0.5),
    ("som:gaivotas:5", "c1", 0, 0.2, 0.25),
    ("som:ondas:6", "c1", 1, 0.2, 0.2),
    ("pisca", "c2", 4, 0.3, 0.45),
    ("subida", "c2", 7, 0.0, 0.4),
    ("som:gaivotas:5", "c3", 3, 0.2, 0.25),
    ("pega", "volta", 3, 0.3, 0.5),
]
PAUSAS = {("c1", 6): 0.6, ("c2", 1): 0.7, ("c2", 4): 0.5, ("c2", 10): 1.6, ("c3", 3): 0.4, ("casa", 12): 1.2}

BPM = 116
PAES = letra("""
Ei, turminha! Vem cantar!
Cinco pães e dois peixinhos! Hey! Hey!
Mão pra cima, vem cantar! Uô, uô!
Quem reparte com alegria vê o pouco se multiplicar!
Bate palma, bate o pé! Aleluia!
Um menino lá no monte seu lanchinho ofereceu
Jesus deu graças ao Senhor e o pão se repartiu
Todo mundo se sentou, todo mundo se fartou
Doze cestos sobejaram, que bênção o Senhor mandou
Cinco pães e dois peixinhos! Hey! Hey!
Mão pra cima, vem cantar! Uô, uô!
Quem reparte com alegria vê o pouco se multiplicar!
Bate palma, bate o pé! Aleluia!
Cinco pães e dois peixinhos! Aleluia! Êêê!
""")
MUSICAS = {
    # A abertura usa só o começo (intro + 1º refrão); a final é a música inteira
    "abertura": {"letra": PAES, "compassos": 14, "abre": 2, "duracao": 40.0, "arquivo": "paes"},
    "final": {"letra": PAES, "compassos": 14, "abre": 2, "duracao": 88.0, "arquivo": "paes"},
}
ACORDES = {}
