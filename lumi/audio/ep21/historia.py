"""Episódio 21 (série bíblica "Lumi na Bíblia"): "Deus Criou Tudo!" (Gênesis 1 e 2, versão ACF).
A turma joga lixo no chão do quintal. A Lumi abre a Bíblia, acende a lanterna (Salmo 119:105) e a turma, de jaleco de cientista e lupa,
vê os seis dias da criação e o descanso do sétimo dia. A turma só observa; Deus é só luz e voz (sem rosto).
Versículo da Lumi: "No princípio, criou Deus os céus e a terra" (Gênesis 1:1). O src/ep21/tempo.ts usa os índices das falas: ao acrescentar, ponha no fim da cena."""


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
    "A": ("antonio", "-6%", 0.9),     # voz de Deus (só a voz: sem rosto)
}

ROTEIRO = [
    ("musica", "abertura"),
    ("casa", [
        ("N", "Numa tarde de sol, a turma fez um piquenique no quintal, de jaleco de cientista e lupa na mão, para estudar a natureza."),
        ("E", "Acabou o lanchinho! Joga tudo no chão, Miguel, depois a gente vê!"),
        ("M", "Pronto! Latinha, papel, saquinho... lá vai tudo para a grama!"),
        ("L", "Gente... o quintal está cheio de lixo."),
        ("E", "E daí? A natureza é grande, ninguém vai perceber!"),
        ("L", "Será? Hoje eu vou mostrar de onde veio toda a natureza."),
        ("M", "De onde, Lumi?"),
        ("L", "Do começo de tudo! Vamos ver como Deus criou o mundo."),
        ("E", "Uau! Eu vou ver o mundo nascendo? Com jaleco e lupa, igual cientista de verdade?"),
        ("L", "Isso mesmo! Mas lá a gente só olha, sem mexer em nada."),
        ("N", "A Lumi abriu a Bíblia no livro de Gênesis, capítulo um, e acendeu a sua lanterna em cima da página."),
        ("L", "A Bíblia diz: lâmpada para os meus pés é a tua palavra. Segura firme, turma!"),
        ("N", "A luz ficou forte, cada vez mais forte... e a turma foi parar dentro da história!"),
    ]),
    ("dias1", [
        ("E", "Ai! Está tudo escuro! Eu não enxergo nada!"),
        ("M", "Nem eu! Cadê o chão? Parece que a gente está flutuando!"),
        ("L", "Psiu! Vamos só observar, turma."),
        ("N", "No princípio, criou Deus os céus e a terra. E a terra era sem forma e vazia; e havia trevas sobre a face do abismo; e o Espírito de Deus se movia sobre a face das águas."),
        ("A", "Haja luz."),
        ("N", "E houve luz! E viu Deus que era boa a luz. E Deus chamou à luz Dia; e às trevas chamou Noite. E foi a tarde e a manhã, o dia primeiro."),
        ("E", "Uau! Deus só falou, e a luz apareceu!"),
        ("N", "No dia segundo, Deus disse: haja uma expansão no meio das águas. E Deus chamou à expansão Céus."),
        ("M", "Olha só! Apareceu o céu azul, com nuvens branquinhas!"),
        ("N", "No dia terceiro, Deus disse: ajuntem-se as águas debaixo dos céus num lugar, e apareça a porção seca. E Deus chamou à porção seca Terra, e ao ajuntamento das águas chamou Mares."),
        ("M", "A terra está subindo do meio do mar! Que enorme!"),
        ("N", "E disse Deus: produza a terra erva verde, e árvore frutífera. E assim foi. E Deus viu que era bom. E foi a tarde e a manhã, o dia terceiro."),
        ("E", "Olha! As plantinhas e as flores estão crescendo bem na nossa frente!"),
        ("L", "Tudo isso foi Deus quem fez, só com a sua palavra."),
    ]),
    ("dias2", [
        ("N", "No dia quarto, Deus disse: haja luminares na expansão dos céus, para haver separação entre o dia e a noite."),
        ("N", "E fez Deus os dois grandes luminares: o maior para governar o dia, e o menor para governar a noite. E fez também as estrelas."),
        ("M", "O sol, a lua e um monte de estrelas! Que lindo!"),
        ("E", "Parece que alguém acendeu mil lanternas no céu!"),
        ("N", "E Deus os pôs na expansão dos céus para iluminar a terra. E viu Deus que era bom. Foi a tarde e a manhã, o dia quarto."),
        ("N", "No dia quinto, Deus disse: produzam as águas seres viventes, e voem as aves sobre a terra."),
        ("N", "E Deus criou as grandes baleias, e todo ser vivente que se move nas águas, e toda ave de asas. E Deus os abençoou."),
        ("E", "Olha os peixinhos pulando! E os passarinhos voando!"),
        ("M", "Tem até uma baleia enorme! E de pertinho!"),
        ("L", "A Bíblia diz que Deus viu que era bom. Foi a tarde e a manhã, o dia quinto."),
    ]),
    ("dias3", [
        ("N", "No dia sexto, Deus disse: produza a terra seres viventes conforme a sua espécie: animais domésticos e animais selvagens. E assim foi."),
        ("E", "Uma ovelhinha! Um burrinho! E um cachorrinho!"),
        ("M", "Cada bicho é de um jeito. Deus pensou em tudo!"),
        ("N", "Então disse Deus: façamos o homem à nossa imagem, conforme a nossa semelhança. E criou Deus o homem à sua imagem; macho e fêmea os criou."),
        ("N", "E Deus os abençoou, e deu a eles o cuidado de toda a terra. E viu Deus tudo quanto tinha feito, e eis que era muito bom. Foi a tarde e a manhã, o dia sexto."),
        ("L", "Foi por amor que Deus criou as pessoas. Você e eu também somos obra de Deus!"),
        ("N", "No dia sétimo, Deus terminou a sua obra e descansou. E Deus abençoou o dia sétimo, e o santificou."),
        ("E", "Deus fez o mundo inteiro só falando! E depois descansou!"),
        ("M", "Tudo era tão bonito... e a gente jogou lixo no quintal."),
        ("L", "Turma, segura firme! Hora de voltar para casa!"),
    ]),
    ("volta", [
        ("N", "E a luz da lanterna trouxe a turma de volta para o quintal."),
        ("E", "Lumi... Deus fez tudo tão lindo, e a gente jogou lixo no chão!"),
        ("M", "Vamos recolher tudo agora mesmo!"),
        ("N", "E a turma recolheu cada papel, cada latinha e cada saquinho, e pôs tudo na lixeira."),
        ("L", "Cuidar da natureza é cuidar do presente que Deus nos deu."),
        ("N", "É hora do Versículo da Lumi! Vamos repetir juntos?"),
        ("L", "No princípio, criou Deus os céus e a terra. Gênesis, capítulo um, versículo um."),
        ("E", "No princípio, criou Deus os céus e a terra!"),
        ("M", "No princípio, criou Deus os céus e a terra!"),
        ("N", "Deus criou tudo com amor, e quer que a gente cuide de tudo o que ele criou."),
        ("E", "Agora, vamos cantar o louvor da criação!"),
    ]),
    ("musica", "final"),
    ("tchau", [
        ("L", "Até logo, turminha! Gostou de ver a criação do mundo com a gente?"),
        ("E", "E não esquece: lixo no lixo!"),
        ("M", "E na próxima história da Bíblia, você vem com a gente!"),
        ("L", "Até a próxima história!"),
    ]),
]

# (tipo, cena, índice da fala, atraso, ganho[, "fim"]). Amostras reais CC0 (Openverse) em canais/sons/biblioteca.
EFEITOS = [
    ("subida", "casa", 12, 0.2, 0.6),
    ("pisca", "casa", 11, 0.4, 0.5),
    ("som:pop:2", "casa", 2, 0.5, 0.4),
    ("pisca", "dias1", 4, 0.0, 0.6),
    ("subida", "dias1", 4, 0.1, 0.5),
    ("som:ondas:6", "dias1", 3, 0.2, 0.25),
    ("som:rio:6", "dias1", 9, 0.4, 0.25),
    ("pisca", "dias2", 1, 0.4, 0.5),
    ("subida", "dias2", 0, 0.3, 0.5),
    ("som:gaivotas:5", "dias2", 6, 0.2, 0.25),
    ("pisca", "dias3", 3, 0.6, 0.5),
    ("subida", "dias3", 3, 0.6, 0.5),
    ("pisca", "dias3", 6, 0.3, 0.4),
    ("subida", "dias3", 9, 0.4, 0.6),
    ("pega", "volta", 3, 0.2, 0.5),
]
PAUSAS = {("dias1", 4): 1.4, ("dias1", 5): 0.4, ("dias1", 3): 0.6, ("dias2", 1): 0.4, ("dias3", 3): 0.4, ("dias3", 6): 1.2, ("casa", 12): 1.2, ("dias1", 0): 0.8, ("dias3", 9): 0.8}

BPM = 116
CRIACAO = letra("""
Ei, turminha! Vem cantar!
Deus criou tudo! Tudo! Tudo!
Mão pra cima, que beleza! Uô, uô!
Céu e mar, bichos e flores!
Bate palma, bate o pé! Aleluia!
No princípio Deus falou e a luz brilhou
Fez o céu, o mar, a terra e a flor
Sol e lua e as estrelas, peixe, pássaro e leão
E fez você e eu, com amor no coração
Deus criou tudo! Tudo! Tudo!
Mão pra cima, que beleza! Uô, uô!
Céu e mar, bichos e flores!
Bate palma, bate o pé! Aleluia!
Deus criou tudo! Aleluia! Êêê!
""")
MUSICAS = {
    # A abertura usa só o começo (intro + 1º refrão); a final é a música inteira
    "abertura": {"letra": CRIACAO, "compassos": 14, "abre": 2, "duracao": 40.0, "arquivo": "criacao"},
    "final": {"letra": CRIACAO, "compassos": 14, "abre": 2, "duracao": 88.0, "arquivo": "criacao"},
}
ACORDES = {}
