"""Episódio 11: "Tudo Bem Ficar Triste!" (quinta: sentimentos e amizade). O Miguel termina um dinossauro de
blocos e a Lumi, apressada, esbarra nele e derruba tudo. O Miguel fica triste e calado; a Lumi tenta montar
rapidinho (sai torto), a Eloá tenta fazer ele rir do jeito dela (não funciona); só quando perguntam como ele
está se sentindo e a Lumi pede desculpa é que ele fala, e os três reconstroem juntos um dinossauro ainda maior.
Lumi ensina: Sad, Sorry, Happy. O src/ep11/tempo.ts usa os índices das falas."""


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
    ("musica", "sentir"),
    ("descoberta", [
        ("N", "Numa tarde de sol, o Miguel estava construindo uma coisa muito especial no quintal."),
        ("E", "Uau, Miguel! O que você está fazendo?"),
        ("M", "Um dinossauro de blocos! Falta só a cabeça... Pronto!"),
        ("E", "Ficou lindo! Ele parece de verdade!"),
        ("M", "Eu demorei a manhã inteira. É o meu dinossauro preferido."),
        ("N", "Bem nessa hora, lá vinha a Lumi, correndo toda apressada."),
        ("L", "Gente! Gente! Vem ver, eu achei uma borboleta azul!"),
        ("N", "E, sem olhar pra frente, a Lumi esbarrou no dinossauro. Cataploft!"),
        ("E", "Ai, não! O dinossauro caiu todinho!"),
        ("L", "Ops... Eu não vi que ele estava ali."),
        ("N", "O Miguel ficou olhando os bloquinhos no chão. E não disse nada."),
        ("E", "Miguel? Você está bem?"),
        ("M", "Hum... Eu não quero falar agora."),
        ("N", "O Miguel abaixou a cabeça. Ele estava se sentindo muito, muito triste."),
        ("L", "Ih... E agora? O que a gente faz?"),
    ]),
    ("tentativas", [
        ("L", "Já sei! Eu monto de novo, rapidinho! Rapidinho mesmo!"),
        ("N", "A Lumi pegou os blocos e foi empilhando bem depressa, sem prestar atenção."),
        ("L", "Pronto! Ficou... hum... um pouquinho diferente."),
        ("E", "Lumi, a cabeça ficou embaixo, e as patas ficaram lá em cima!"),
        ("M", "Não é assim... Não era assim o meu dinossauro."),
        ("L", "Ih... Fui apressada de novo. Eu só queria consertar logo."),
        ("E", "Tive uma ideia! Eu faço o Miguel rir, do meu jeito! Olha a minha careta!"),
        ("N", "A Eloá fez careta, dançou e cantou uma música bem engraçada."),
        ("E", "Lá, lá, lá, o dinossauro caiu, mas tudo bem, lá, lá, lá!"),
        ("M", "Eloá... Eu não quero rir agora."),
        ("E", "Ah... Eu fiz do meu jeito, mas não perguntei o que ele queria."),
        ("N", "As meninas ficaram quietinhas. Ninguém sabia o que fazer."),
        ("L", "Espera... A gente tentou consertar, tentou fazer rir... mas a gente esqueceu de perguntar."),
        ("E", "Perguntar o quê?"),
        ("L", "Como o Miguel está se sentindo!"),
        ("L", "Miguel... como você está se sentindo?"),
        ("M", "Eu... Eu estou triste. E um pouco bravo também."),
        ("M", "Eu demorei muito pra construir. E caiu tudo de uma vez."),
        ("L", "Faz sentido ficar triste, Miguel. Eu também ficaria."),
        ("L", "Sad! Sad quer dizer triste!"),
        ("E", "Sad!"),
        ("M", "Sad..."),
        ("L", "Miguel, me desculpa. Eu estava correndo e não olhei. Sorry!"),
        ("L", "Sorry quer dizer desculpa!"),
        ("E", "Sorry!"),
        ("M", "Tudo bem, Lumi. Obrigado por perguntar. Já estou me sentindo um pouquinho melhor."),
    ]),
    ("juntos", [
        ("E", "Abraço da turma! Todo mundo junto!"),
        ("N", "E os três se abraçaram bem apertado."),
        ("M", "Sabe de uma coisa? Deixa que eu construo! Mas... vocês me ajudam?"),
        ("L", "Claro! Agora a gente vai devagarinho, do jeito que você ensinar."),
        ("M", "Primeiro as patas, embaixo. Depois a barriga. E o pescoço bem comprido!"),
        ("N", "O Miguel mostrava, a Lumi segurava, e bloquinho por bloquinho o dinossauro foi subindo de novo."),
        ("M", "Agora a cabeça... Lá em cima!"),
        ("E", "Tive uma ideia! Posso colocar espinhos coloridos nas costas dele?"),
        ("M", "Pode! Vai ficar ainda mais bonito!"),
        ("L", "Vamos contar os espinhos? Um! Dois! Três! Quatro! Cinco!"),
        ("E", "Cinco espinhos coloridos! Ficou o dinossauro mais lindo do mundo!"),
        ("M", "Ficou melhor do que o primeiro. Porque agora foi todo mundo junto!"),
        ("L", "Happy! Happy quer dizer feliz!"),
        ("E", "Happy!"),
        ("M", "Happy!"),
        ("N", "E bem nessa hora, quem apareceu pulando na cabeça do dinossauro? O Bubu!"),
        ("M", "Ha, ha! Cuidado, Bubu! Mas pode ficar, tem lugar pra você também!"),
        ("M", "Sabe... eu fiquei triste, e tudo bem. Foi bom contar pra vocês."),
        ("L", "Quando um amigo fica triste, a gente pergunta, escuta e ajuda!"),
        ("N", "Todo mundo fica triste às vezes. E falar o que a gente sente deixa o coração mais leve."),
        ("E", "Agora, vamos dançar a música dos sentimentos!"),
    ]),
    ("musica", "final"),
    ("tchau", [
        ("L", "Até logo, turminha! E você, como está se sentindo hoje?"),
        ("E", "Feliz? Triste? Tudo bem sentir!"),
        ("M", "E se precisar, é só pedir um abraço!"),
        ("L", "Sad, sorry, happy! Até a próxima aventura!"),
    ]),
]

# (tipo, cena, índice da fala, atraso, ganho). Amostras reais CC0 (Openverse) em canais/sons/biblioteca.
EFEITOS = [
    ("bloco", "descoberta", 2, 2.2, 0.6),
    ("pega", "descoberta", 2, 2.6, 0.5),
    ("som:blocos-caindo:3", "descoberta", 7, 0.1, 0.9, "fim"),
    ("bloco", "tentativas", 1, 1.0, 0.5),
    ("bloco", "tentativas", 1, 1.6, 0.5),
    ("bloco", "tentativas", 1, 2.2, 0.5),
    ("boing", "tentativas", 2, 0.4, 0.6),
    ("boing", "tentativas", 7, 0.8, 0.5),
    ("pisca", "juntos", 1, 0.6, 0.5),
    ("bloco", "juntos", 5, 1.0, 0.5),
    ("bloco", "juntos", 5, 2.0, 0.5),
    ("bloco", "juntos", 5, 3.0, 0.5),
    ("pega", "juntos", 6, 1.4, 0.6),
    ("som:eba", "juntos", 10, 0.1, 0.6, "fim"),
    ("som:sapo-croac", "juntos", 15, 0.1, 0.7, "fim"),
]
# Segundos a mais depois da fala, para o som real caber antes da próxima
PAUSAS = {("descoberta", 7): 1.6, ("descoberta", 11): 0.6, ("juntos", 10): 1.0, ("juntos", 15): 1.4}

BPM = 120
SENTIR = letra("""
Ei, turminha! Como você tá?
Feliz, feliz! Pula, pula! Iê!
Triste, triste? Buá, buá!
Bravo, bravo? Bate o pé! Tum, tum!
Happy, sad, friends! Abraço, vem cá!
Todo mundo sente, todo mundo chora
Pode falar, a gente não vai embora
Conta pra mim o que você tá sentindo
Com um abraço, o dia fica lindo!
Feliz, feliz! Pula, pula! Iê!
Triste, triste? Buá, buá!
Happy, sad, friends! Abraço, vem cá!
Abraço da turma! Êêê!
""")
MUSICAS = {
    "sentir": {"letra": SENTIR, "compassos": 14, "abre": 2, "duracao": 85.0, "arquivo": "sentir"},
    "final": {"letra": SENTIR, "compassos": 14, "abre": 2, "duracao": 85.0, "arquivo": "sentir"},
}
ACORDES = {}
