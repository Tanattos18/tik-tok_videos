"""Episódio 17 (série "Lumi na Bíblia"): "Davi e Golias" (1 Samuel 17). Eloá acha que não consegue cantar sozinha porque é a menor.
A Lumi abre a Bíblia, acende a lanterna (Salmo 119:105) e a turma, de turista (chapéu de pastor, cajadinho), vê os dois exércitos
no vale de Elá, o gigante Golias, o menino pastor Davi, a funda e a pedrinha, e a queda do gigante. A turma só observa.
Versículo da Lumi: "Tudo posso naquele que me fortalece" (Filipenses 4:13).
O src/ep17/tempo.ts usa os índices das falas: ao acrescentar, ponha no fim da cena."""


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
    "L": ("francisca", "+2%", 1.10),  # Lumi (16/11/2026: a Thalita Multilingual escorregava para o espanhol; escolha do usuário: opção B)
    "E": ("francisca", "+4%", 1.2),   # Eloá, 7 anos
    "M": ("antonio", "+2%", 1.2),     # Miguel, 9 anos
    "G": ("antonio", "-12%", 0.8),    # Golias (gigante, voz grave)
    "D": ("antonio", "+6%", 1.3),     # Davi (menino pastor)
}

ROTEIRO = [
    ("musica", "abertura"),
    ("casa", [
        ("N", "Naquela tarde, a turma estava ensaiando um louvor no quintal."),
        ("L", "Eloá! Amanhã você vai cantar sozinha na festa da igreja! Que legal!"),
        ("E", "Eu não vou conseguir... Eu sou a menor da turma. E se a minha voz não aparecer?"),
        ("M", "Mas você canta muito bonito, Eloá!"),
        ("E", "Todo mundo é maior do que eu... Eu sou pequenininha demais."),
        ("L", "Sabe de uma coisa? Tem uma história na Bíblia de um menino pequeno que enfrentou um gigante!"),
        ("E", "Um gigante? De verdade?"),
        ("L", "Um gigante enorme! Vamos ver de pertinho?"),
        ("N", "A Lumi abriu a Bíblia no livro de Primeiro Samuel, capítulo dezessete, e acendeu a sua lanterna em cima da página."),
        ("L", "A Bíblia diz: lâmpada para os meus pés é a tua palavra. Segura firme, turma!"),
        ("N", "A luz ficou forte, cada vez mais forte... e a turma foi parar dentro da história!"),
    ]),
    ("deserto", [
        ("E", "Uau! Quanta gente! Ainda bem que eu trouxe o meu chapéu de pastor!"),
        ("M", "E eu trouxe o meu cajadinho! Olha quantos soldados!"),
        ("N", "Era o vale de Elá. De um lado do vale, o exército dos filisteus. Do outro lado, o exército de Israel, com o rei Saul."),
        ("L", "Dois exércitos, um de cada lado, e o vale bem no meio!"),
        ("N", "Do meio dos filisteus saiu um guerreiro enorme. O nome dele era Golias, e ele tinha quase três metros de altura."),
        ("M", "Olha o tamanho dele! É um gigante de verdade!"),
        ("N", "Golias usava um capacete de bronze, uma armadura brilhante, e carregava uma lança muito grande."),
        ("E", "Até o meu pescoço doeu de olhar para cima!"),
        ("N", "Todas as manhãs e todas as tardes, durante quarenta dias, Golias gritava para o exército de Israel:"),
        ("G", "Escolham um homem para lutar comigo! Se ele me vencer, nós seremos seus servos!"),
        ("N", "Quando o rei Saul e os soldados ouviam isso, ficavam com muito medo. Ninguém queria lutar."),
        ("M", "Eu entendo eles... Ele é gigante demais!"),
        ("N", "Mas no meio do povo havia um menino pastor chamado Davi. Ele era o mais novo dos irmãos, e tinha vindo levar pão e queijo para os irmãos que estavam no exército."),
        ("E", "Olha! Ele é pequeno, igual a mim!"),
        ("D", "Ninguém precisa ter medo por causa dele! Eu vou lutar contra esse filisteu!"),
        ("N", "O rei Saul respondeu: Você é só um menino, e ele é guerreiro desde a juventude!"),
        ("D", "Eu cuido das ovelhas do meu pai. Quando veio um leão e um urso, o Senhor me livrou. Ele também vai me livrar deste gigante!"),
        ("N", "Então o rei Saul quis vestir Davi com a sua armadura. Mas era tão grande que Davi nem conseguia andar. Davi tirou tudo."),
        ("L", "Ele vai do jeitinho dele mesmo!"),
    ]),
    ("mar", [
        ("N", "Davi pegou o seu cajado, escolheu cinco pedrinhas lisas no riacho e guardou no seu alforje de pastor. Com a funda na mão, foi andando em direção ao gigante."),
        ("E", "Só cinco pedrinhas? E uma funda?"),
        ("N", "Golias olhou para Davi e achou que ele não era ninguém."),
        ("G", "Venha cá, menino! Você não me assusta!"),
        ("M", "Davi está indo sozinho! Sem armadura e sem espada!"),
        ("N", "Mas Davi respondeu com coragem:"),
        ("D", "Você vem a mim com espada, com lança e com escudo. Mas eu vou a você em nome do Senhor dos Exércitos! A batalha é do Senhor!"),
        ("L", "Ele não confia na própria força. Ele confia em Deus!"),
        ("N", "O gigante começou a andar para cima de Davi. E Davi correu ao encontro dele."),
        ("E", "Ai, ai, ai! Eu não consigo olhar!"),
        ("N", "Davi pôs a mão no alforje, pegou uma pedrinha, girou a funda, e atirou."),
        ("M", "A pedra voou! Voou! Voou!"),
        ("N", "A pedrinha acertou a testa de Golias, e o gigante caiu no chão."),
        ("L", "O gigante caiu! Com uma pedrinha só!"),
        ("N", "Davi nem tinha uma espada na mão. Foi Deus quem deu a vitória! Quando os filisteus viram que o seu campeão tinha caído, saíram correndo. E o povo de Israel gritou de alegria."),
        ("E", "Ele era pequeno, mas Deus estava com ele! Que festa!"),
        ("L", "Turma, segura firme! Hora de voltar para casa!"),
    ]),
    ("volta", [
        ("N", "E a luz da lanterna trouxe a turma de volta para o quintal."),
        ("E", "Lumi... O Davi era pequeno, mas não teve medo, porque Deus estava com ele."),
        ("L", "Isso mesmo! Davi era pequeno, mas Deus era grande na vida dele."),
        ("M", "Então, Eloá, amanhã Deus vai estar com você na hora de cantar!"),
        ("E", "Mas eu ainda sou pequenininha..."),
        ("L", "E o Davi também era! O que importa não é o tamanho. É Deus que fortalece a gente!"),
        ("N", "É hora do Versículo da Lumi! Vamos repetir juntos?"),
        ("L", "Tudo posso naquele que me fortalece. Filipenses, capítulo quatro, versículo treze."),
        ("E", "Tudo posso naquele que me fortalece!"),
        ("M", "Tudo posso naquele que me fortalece!"),
        ("N", "Quando você se sentir pequeno, lembre: com Deus, você pode!"),
        ("E", "Agora, vamos cantar o louvor do pequenino!"),
    ]),
    ("musica", "final"),
    ("tchau", [
        ("L", "Até logo, turminha! Gostou de conhecer o Davi com a gente?"),
        ("E", "Tudo posso naquele que me fortalece!"),
        ("M", "E na próxima história da Bíblia, você vem com a gente!"),
        ("L", "Até a próxima história!"),
    ]),
]

# (tipo, cena, índice da fala, atraso, ganho[, "fim"]). Amostras reais CC0 (Openverse) em canais/sons/biblioteca.
EFEITOS = [
    ("subida", "casa", 10, 0.2, 0.6),
    ("pisca", "casa", 9, 0.4, 0.5),
    ("som:passos-areia:4", "deserto", 0, 0.2, 0.35),
    ("vento", "mar", 10, 0.9, 0.6),
    ("som:aplausos:3", "mar", 14, 3.0, 0.6),
    ("subida", "mar", 16, 0.4, 0.6),
    ("pega", "volta", 7, 0.2, 0.5),
]
PAUSAS = {("mar", 10): 1.2, ("mar", 12): 1.2, ("mar", 16): 1.0, ("casa", 10): 1.2}

BPM = 116
CAMINHO = letra("""
Ei, turminha! Vem cantar!
Com Deus eu posso! Eu posso! Eu posso!
Mão pra cima, louva a Deus! Uô, uô!
Mesmo pequeno, Deus me fortalece!
Bate palma, bate o pé! Aleluia!
Davi era pequeno e o gigante gritou
Uma funda, uma pedra, e Deus ajudou
O grande caiu, o pequeno ficou
Com Deus a vitória chegou!
Com Deus eu posso! Eu posso! Eu posso!
Mão pra cima, louva a Deus! Uô, uô!
Mesmo pequeno, Deus me fortalece!
Bate palma, bate o pé! Aleluia!
Deus é fiel! Aleluia! Êêê!
""")
MUSICAS = {
    # A abertura usa só o começo (intro + 1º refrão); a final é a música inteira
    "abertura": {"letra": CAMINHO, "compassos": 14, "abre": 2, "duracao": 40.0, "arquivo": "posso"},
    "final": {"letra": CAMINHO, "compassos": 14, "abre": 2, "duracao": 88.0, "arquivo": "posso"},
}
ACORDES = {}
