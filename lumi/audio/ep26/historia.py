"""Episódio 26 (série bíblica "Lumi na Bíblia"): "O Bom Samaritano" (Lucas 10:25-37, versão ACF).
Um colega novo chega à escola e o Miguel não quer brincar com ele. A Lumi abre a Bíblia, acende a lanterna (Salmo 119:105) e a turma,
de chapéu de sol e com o kit de primeiros socorros, vê de perto o homem que desceu de Jerusalém para Jericó e caiu nas mãos dos salteadores,
o sacerdote e o levita que passaram de largo e o samaritano que parou, cuidou dele e o levou a uma hospedaria. A turma só observa.
Versículo da Lumi: "Amarás o teu próximo como a ti mesmo" (Lucas 10:27).
O src/ep26/tempo.ts usa os índices das falas: ao acrescentar, ponha no fim da cena."""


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
    "J": ("antonio", "+2%", 1.0),     # (não usado neste episódio)
}

ROTEIRO = [
    ("musica", "abertura"),
    ("casa", [
        ("N", "Numa manhã de sol, a turma brincava no quintal, cada um de chapéu de sol e com o seu kit de primeiros socorros."),
        ("E", "Miguel, hoje chegou um colega novo na minha escola. Ele fala diferente e ficou sozinho no recreio."),
        ("M", "Ah, eu não vou brincar com ele. Ele é diferente de mim, e eu nem conheço!"),
        ("E", "Mas ele estava tão tristinho, Miguel!"),
        ("L", "Calma, gente. Eu conheço uma história de Jesus sobre quem é o nosso próximo."),
        ("E", "Nosso próximo? Conta, Lumi!"),
        ("L", "É a história de um homem que ficou machucado na estrada, e de quem parou para ajudar."),
        ("M", "Uma estrada? Eu quero ver!"),
        ("E", "Eu também! E já estou de chapéu e com o meu kit!"),
        ("L", "Isso mesmo! Mas lá a gente só olha, sem mexer em nada."),
        ("N", "A Lumi abriu a Bíblia no livro de Lucas, capítulo dez, e acendeu a sua lanterna em cima da página."),
        ("L", "A Bíblia diz: lâmpada para os meus pés é a tua palavra. Segura firme, turma!"),
        ("N", "A luz ficou forte, cada vez mais forte... e a turma foi parar dentro da história!"),
    ]),
    ("c1", [
        ("E", "Quanta pedra! A gente está na estrada que vai de Jerusalém até Jericó!"),
        ("N", "Jesus contou que certo homem descia de Jerusalém para Jericó,"),
        ("N", "e caiu nas mãos dos salteadores, os quais o despojaram, e se retiraram, deixando-o meio morto."),
        ("E", "Ai, coitado! Ele ficou sozinho no chão, machucado."),
        ("N", "E, ao acaso, descia pelo mesmo caminho um certo sacerdote;"),
        ("M", "Ele vai ajudar, né, Lumi? Ele é um sacerdote!"),
        ("L", "Psiu! Vamos só observar, turma."),
        ("N", "e, vendo-o, passou de largo."),
        ("E", "Ele nem parou... Ele foi embora."),
    ]),
    ("c2", [
        ("N", "E igualmente também um levita, chegando àquele lugar, e vendo-o, passou de largo."),
        ("E", "O segundo também foi embora?"),
        ("M", "Eu não acredito... eles viram o homem machucado e não ajudaram."),
        ("L", "Shhh... vamos ver o que vai acontecer."),
        ("N", "Mas um samaritano, que ia de viagem, chegou ao pé dele; e, vendo-o, moveu-se de íntima compaixão."),
        ("N", "E, aproximando-se, atou-lhe as feridas, deitando-lhes azeite e vinho;"),
        ("E", "Ele parou para cuidar! Ele tem um coração muito bondoso."),
        ("M", "E ele nem conhece o homem..."),
        ("L", "Mas Deus conhece, e o samaritano fez o que é certo."),
    ]),
    ("c3", [
        ("N", "e, pondo-o sobre a sua cavalgadura, levou-o para uma estalagem, e cuidou dele."),
        ("E", "Olha! Ele colocou o homem no burrinho, e a viagem foi devagarzinho."),
        ("N", "E, partindo no outro dia, tirou dois dinheiros, e deu-os ao hospedeiro, e disse-lhe: Cuida dele;"),
        ("N", "e tudo o que de mais gastares, eu, quando voltar, te pagarei."),
        ("M", "Ele pagou tudo e prometeu voltar. Que amigo!"),
        ("N", "Então Jesus perguntou: Qual destes três te parece que foi o próximo daquele que caiu nas mãos dos salteadores?"),
        ("N", "E disse o doutor da lei: O que usou de misericórdia para com ele. Disse-lhe, pois, Jesus: Vai, e faze da mesma maneira."),
        ("E", "O samaritano ajudou, mesmo sendo diferente do homem!"),
        ("L", "O nosso próximo é qualquer pessoa que precisa de ajuda."),
        ("M", "Até um colega novo que ninguém conhece..."),
        ("L", "Isso mesmo, Miguel! Então vamos voltar para casa, turma!"),
    ]),
    ("volta", [
        ("N", "E a luz da lanterna trouxe a turma de volta para o quintal."),
        ("M", "Eloá, eu errei. Amanhã eu quero conhecer o seu colega novo."),
        ("E", "Que bom, Miguel! Eu vou chamar ele para brincar com a gente!"),
        ("N", "Os dois se abraçaram, felizes."),
        ("L", "Quando a gente ajuda, o coração fica quentinho."),
        ("N", "É hora do Versículo da Lumi! Vamos repetir juntos?"),
        ("L", "Amarás o teu próximo como a ti mesmo. Lucas dez, versículo vinte e sete."),
        ("E", "Amarás o teu próximo como a ti mesmo!"),
        ("M", "Amarás o teu próximo como a ti mesmo!"),
        ("N", "Deus nos ama muito, e nos ensina a amar as outras pessoas."),
        ("E", "Agora, vamos cantar o louvor do bom samaritano!"),
    ]),
    ("musica", "final"),
    ("tchau", [
        ("L", "Até logo, turminha! Gostou de ver o samaritano ajudar?"),
        ("E", "E não esquece: ajudar deixa o coração quentinho!"),
        ("M", "E na próxima história da Bíblia, você vem com a gente!"),
        ("L", "Até a próxima história!"),
    ]),
]

# (tipo, cena, índice da fala, atraso, ganho[, "fim"]). Amostras reais CC0 (Openverse) em canais/sons/biblioteca.
EFEITOS = [
    ("subida", "casa", 12, 0.2, 0.6),
    ("pisca", "casa", 11, 0.4, 0.5),
    ("pisca", "c2", 4, 0.3, 0.45),
    ("subida", "c3", 6, 0.0, 0.4),
    ("pega", "volta", 3, 0.3, 0.5),
]
PAUSAS = {("c1", 6): 0.6, ("c2", 3): 0.6, ("c3", 4): 0.6, ("casa", 12): 1.2}

BPM = 116
SAMARITANO = letra("""
Ei, turminha! Vem cantar!
Ame o seu próximo, vem ajudar! Hey! Hey!
Como o bom samaritano, vamos cuidar! Uô, uô!
Quem tem amor sempre quer ajudar!
Bate palma, bate o pé! Aleluia!
Um homem na estrada ficou machucado
Dois passaram direto sem querer olhar
Mas o samaritano parou pra cuidar
Com amor e carinho, que bom, meu Senhor
Ame o seu próximo, vem ajudar! Hey! Hey!
Como o bom samaritano, vamos cuidar! Uô, uô!
Quem tem amor sempre quer ajudar!
Bate palma, bate o pé! Aleluia!
Vai e faz assim! Aleluia! Êêê!
""")
MUSICAS = {
    # A abertura usa só o começo (intro + 1º refrão); a final é a música inteira
    "abertura": {"letra": SAMARITANO, "compassos": 14, "abre": 2, "duracao": 40.0, "arquivo": "samaritano"},
    "final": {"letra": SAMARITANO, "compassos": 14, "abre": 2, "duracao": 88.0, "arquivo": "samaritano"},
}
ACORDES = {}
