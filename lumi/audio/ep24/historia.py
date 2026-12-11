"""Episódio 24 (série bíblica "Lumi na Bíblia"): "Zaqueu na Árvore" (Lucas 19:1-10, versão ACF).
A Eloá pegou o carrinho do Miguel sem pedir. A Lumi abre a Bíblia, acende a lanterna (Salmo 119:105) e a turma, de boné virado e binóculo,
vê de perto Jesus passando por Jericó, Zaqueu (baixinho) subindo no sicômoro, Jesus chamando-o pelo nome, Zaqueu descendo com alegria
e prometendo devolver tudo. A turma só observa; Jesus fala (voz "A") e Zaqueu fala (voz "Z").
Versículo da Lumi: "O Filho do Homem veio buscar o que se havia perdido" (Lucas 19:10).
O src/ep24/tempo.ts usa os índices das falas: ao acrescentar, ponha no fim da cena."""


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
    "A": ("antonio", "-6%", 0.9),     # Jesus (só a voz: fala só o que está em Lucas 19)
    "Z": ("antonio", "+8%", 1.05),    # Zaqueu
}

ROTEIRO = [
    ("musica", "abertura"),
    ("casa", [
        ("N", "Numa tarde de sol, a turma brincava no quintal, cada um de boné virado e com o seu binóculo."),
        ("M", "Gente, cadê o meu carrinho de blocos? Eu deixei aqui e ele sumiu!"),
        ("E", "Eu... eu peguei, Miguel. Eu não pedi, e agora estou com vergonha de devolver."),
        ("M", "Poxa, Eloá!"),
        ("L", "Calma, Miguel. Eu conheço uma história sobre um homem que errou e quis devolver tudo."),
        ("E", "Quem, Lumi?"),
        ("L", "Um homem baixinho que subiu numa árvore só para ver Jesus passar."),
        ("M", "Um homem numa árvore? Eu quero ver!"),
        ("E", "Eu também! E já estou de boné virado e de binóculo!"),
        ("L", "Isso mesmo! Mas lá a gente só olha, sem mexer em nada."),
        ("N", "A Lumi abriu a Bíblia no livro de Lucas, capítulo dezenove, e acendeu a sua lanterna em cima da página."),
        ("L", "A Bíblia diz: lâmpada para os meus pés é a tua palavra. Segura firme, turma!"),
        ("N", "A luz ficou forte, cada vez mais forte... e a turma foi parar dentro da história!"),
    ]),
    ("c1", [
        ("E", "Olha quanta gente na rua! A gente está na cidade de Jericó!"),
        ("N", "E, entrando Jesus em Jericó, ia passando."),
        ("N", "E eis que um homem, chamado Zaqueu, que era chefe dos publicanos e era rico,"),
        ("M", "Chefe dos publicanos? Ele cuidava dos impostos, né?"),
        ("N", "procurava ver quem era Jesus, mas não podia, por causa da multidão, porque era de pequena estatura."),
        ("E", "Coitado! Ele é baixinho e só enxerga as costas de todo mundo!"),
        ("N", "E, correndo adiante, subiu a um sicômoro para o ver, porque havia de passar por ali."),
        ("M", "Ele subiu na árvore! Que ideia boa!"),
        ("L", "Psiu! Vamos só observar, turma."),
        ("E", "Olha como ele sobe depressa! Lá de cima ele vai ver tudo!"),
    ]),
    ("c2", [
        ("N", "E, quando Jesus chegou àquele lugar, olhando, viu-o e disse-lhe:"),
        ("A", "Zaqueu, desce depressa, porque hoje me convém pousar em tua casa."),
        ("N", "E ele desceu apressadamente e o recebeu com alegria."),
        ("E", "Ele ficou tão feliz! Jesus chamou o Zaqueu pelo nome!"),
        ("N", "E, vendo todos isto, murmuravam, dizendo que entrara para ser hóspede de um homem pecador."),
        ("M", "Eles estão cochichando, Lumi..."),
        ("L", "Shhh... vamos ver o que o Zaqueu vai fazer."),
        ("N", "Zaqueu, pondo-se em pé, disse ao Senhor:"),
        ("Z", "Senhor, eis que eu dou aos pobres metade dos meus bens e, se nalguma coisa tenho defraudado alguém, o restituo quadruplicado."),
        ("E", "Ele vai devolver tudo, e ainda quatro vezes mais!"),
    ]),
    ("c3", [
        ("N", "E disse-lhe Jesus:"),
        ("A", "Hoje veio a salvação a esta casa, pois também este é filho de Abraão."),
        ("N", "Porque o Filho do homem veio buscar e salvar o que se havia perdido."),
        ("L", "Jesus veio buscar quem estava perdido, e o Zaqueu foi encontrado!"),
        ("E", "Zaqueu devolveu tudo! Eu também preciso devolver uma coisa... o carrinho do Miguel, que eu peguei sem pedir."),
        ("M", "O meu carrinho? Eu estava procurando por ele!"),
        ("L", "Então vamos voltar para casa, turma!"),
    ]),
    ("volta", [
        ("N", "E a luz da lanterna trouxe a turma de volta para o quintal."),
        ("E", "Miguel, desculpa! Eu peguei o seu carrinho sem pedir. Toma, ele é seu!"),
        ("M", "Obrigado por devolver, Eloá! Eu te perdoo. Vamos brincar com ele juntos?"),
        ("N", "A Eloá entregou o carrinho ao Miguel, e os dois deram um abraço."),
        ("L", "Quando a gente pede perdão e devolve, o coração fica leve."),
        ("N", "É hora do Versículo da Lumi! Vamos repetir juntos?"),
        ("L", "O Filho do Homem veio buscar o que se havia perdido. Lucas dezenove, versículo dez."),
        ("E", "O Filho do Homem veio buscar o que se havia perdido!"),
        ("M", "O Filho do Homem veio buscar o que se havia perdido!"),
        ("N", "Jesus procura cada um de nós com muito amor."),
        ("E", "Agora, vamos cantar o louvor do Zaqueu!"),
    ]),
    ("musica", "final"),
    ("tchau", [
        ("L", "Até logo, turminha! Gostou de ver Jesus chamar o Zaqueu pelo nome?"),
        ("E", "E não esquece: pedir perdão e devolver deixa o coração leve!"),
        ("M", "E na próxima história da Bíblia, você vem com a gente!"),
        ("L", "Até a próxima história!"),
    ]),
]

# (tipo, cena, índice da fala, atraso, ganho[, "fim"]). Amostras reais CC0 (Openverse) em canais/sons/biblioteca.
EFEITOS = [
    ("subida", "casa", 12, 0.2, 0.6),
    ("pisca", "casa", 11, 0.4, 0.5),
    ("pisca", "c2", 1, 0.3, 0.45),
    ("subida", "c3", 1, 0.0, 0.4),
    ("pega", "volta", 3, 0.3, 0.5),
]
PAUSAS = {("c1", 6): 0.6, ("c2", 1): 0.7, ("c2", 8): 0.6, ("c3", 1): 0.6, ("casa", 12): 1.2}

BPM = 116
ZAQUEU = letra("""
Ei, turminha! Vem cantar!
Zaqueu, desce depressa! Hey! Hey!
Jesus te chamou pelo nome! Uô, uô!
Quem procura o Salvador encontra a alegria!
Bate palma, bate o pé! Aleluia!
Zaqueu era baixinho e subiu no sicômoro
Só queria ver Jesus passando no meio do povo
Jesus olhou lá pra cima e chamou com amor
Hoje eu vou na tua casa, que alegria, meu Senhor
Zaqueu, desce depressa! Hey! Hey!
Jesus te chamou pelo nome! Uô, uô!
Quem procura o Salvador encontra a alegria!
Bate palma, bate o pé! Aleluia!
Zaqueu, desce depressa! Aleluia! Êêê!
""")
MUSICAS = {
    # A abertura usa só o começo (intro + 1º refrão); a final é a música inteira
    "abertura": {"letra": ZAQUEU, "compassos": 14, "abre": 2, "duracao": 40.0, "arquivo": "zaqueu"},
    "final": {"letra": ZAQUEU, "compassos": 14, "abre": 2, "duracao": 88.0, "arquivo": "zaqueu"},
}
ACORDES = {}
