"""Episódio 9: "As Formas da Lumi" (terça: aprender brincando). Quadrado, triângulo e círculo num mundo
onde tudo é quadrado; cada um tenta do seu jeito; juntos constroem o círculo, que vira a lagoa do Bubu.
Lumi ensina: Square, Triangle, Circle. O src/ep9/tempo.ts usa os índices das falas."""


def letra(texto):
    """Transforma versos em (palavra, batida, duração, nota). Cada verso começa em múltiplo de 8 batidas."""
    saida = []
    for i, verso in enumerate(texto.strip().splitlines()):
        palavras = [p.strip(",.!?") for p in verso.split()]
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
    ("musica", "formas"),
    ("descoberta", [
        ("N", "Numa manhã de sol, a turma estava brincando no cantinho de blocos."),
        ("E", "Lumi, olha esse livro! Tem um monte de formas desenhadas!"),
        ("L", "Que legal! Aqui tem um quadrado, um triângulo... e esse redondo aqui, o que é?"),
        ("M", "Esse é o círculo. Mas no mundo de blocos, tudo é quadradinho."),
        ("E", "Será que existe um círculo aqui no nosso mundo?"),
        ("L", "Vamos descobrir!"),
        ("N", "E a turma saiu procurando formas por todo lado."),
        ("L", "Olha! Esse bloco tem quatro lados iguais. É um quadrado! Em inglês, quadrado é square!"),
        ("E", "Square!"),
        ("M", "Square!"),
        ("E", "Quadrado tem aos montes. Mas e o círculo? Não achei nenhum."),
    ]),
    ("tentativas", [
        ("L", "Já sei! É só empilhar uns blocos bem rapidinho, e pronto, um círculo!"),
        ("N", "A Lumi empilhou os blocos correndo. Mas a pilha ficou... quadrada. Quadradinha!"),
        ("L", "Ih... Isso não é redondo. Fui apressada de novo."),
        ("E", "Tive uma ideia! Eu faço um triângulo com três blocos, do meu jeito!"),
        ("N", "A Eloá juntou três blocos. Mas eles ficaram tortos, e o triângulo desmontou!"),
        ("E", "Ah, não! Eu fiz do meu jeito e não escutei ninguém."),
        ("N", "O Miguel estava olhando, quietinho, com uma ideia na cabeça."),
        ("L", "Miguel, você está pensando em alguma coisa?"),
        ("M", "É que... se a gente usar blocos pequenininhos, bem juntinhos, dá pra fazer uma curva."),
        ("E", "Fala mais alto, Miguel! Essa ideia é ótima!"),
        ("M", "Deixa que eu construo!"),
    ]),
    ("juntos", [
        ("N", "Primeiro, o triângulo. O Miguel pôs os blocos de baixo, a Eloá os do meio, e a Lumi a ponta."),
        ("L", "Vamos contar as pontas? Uma! Duas! Três!"),
        ("L", "Três pontas! É um triângulo! Em inglês, triângulo é triangle!"),
        ("E", "Triangle!"),
        ("M", "Triangle!"),
        ("N", "E agora, o mais difícil: o círculo. Bloquinho por bloquinho, bem juntinho, fazendo a curva."),
        ("M", "Um pouquinho pra cá... um pouquinho pra lá..."),
        ("E", "Está ficando redondo! Olha só!"),
        ("L", "É um círculo! Em inglês, círculo é circle!"),
        ("E", "Circle!"),
        ("M", "Circle!"),
        ("N", "E, no meio do círculo, a turma colocou água. Virou uma lagoa redondinha."),
        ("E", "Olha quem chegou!"),
        ("N", "Era o Bubu! Ele pulou dentro da lagoa. Splash!"),
        ("M", "Ha, ha! O Bubu adorou o nosso círculo!"),
        ("L", "Sozinho, ninguém achou um círculo. Mas juntos, a gente construiu um!"),
        ("N", "Quadrado, triângulo e círculo. Quando a gente procura com atenção, as formas estão em todo lugar."),
        ("M", "Agora, vamos dançar a música das formas!"),
    ]),
    ("musica", "final"),
    ("tchau", [
        ("L", "Até logo, turminha! Agora procura um círculo aí na sua casa!"),
        ("E", "E um quadrado!"),
        ("M", "E um triângulo!"),
        ("L", "Até a próxima aventura!"),
    ]),
]

EFEITOS = [
    ("bloco", "tentativas", 1, 0.8, 0.8),
    ("bloco", "tentativas", 4, 2.5, 0.8),
    ("pega", "juntos", 1, 0.4, 0.7),
    ("pega", "juntos", 6, 0.3, 0.7),
    ("pisca", "juntos", 13, 0.6, 0.6),
]

BPM = 120
FORMAS = letra("""
Ei, turminha! Que forma é essa?
Quadrado tem quatro: um, dois, três, quatro!
Triângulo tem três: um, dois, três!
E o círculo é redondo, roda, roda, roda!
Square, triangle, circle! Olé!
Procura, procura, onde é que está?
A janela é quadrada, olha lá!
O telhado é triângulo, ponta pra cima
E a lagoa redondinha, que coisa linda!
Quadrado tem quatro: um, dois, três, quatro!
Triângulo tem três: um, dois, três!
E o círculo é redondo, roda, roda, roda!
Square, triangle, circle! Olé!
Achei as formas! Êêê!
""")
MUSICAS = {
    "formas": {"letra": FORMAS, "compassos": 14, "abre": 2, "duracao": 85.0, "arquivo": "formas2"},
    "final": {"letra": FORMAS, "compassos": 14, "abre": 2, "duracao": 85.0, "arquivo": "formas2"},
}
ACORDES = {}
