"""Episódio 19 (série bíblica "Lumi na Bíblia"): "As Muralhas de Jericó" (Josué 6, versão ACF).
A turma constrói um castelo de blocos e o Miguel quer pular etapas (a torre cai). A Lumi abre a Bíblia, acende a lanterna (Salmo 119:105)
e a turma, de turista (boné de aventureiro e mochila), vê Jericó fechada, o plano de Deus, a ordem de silêncio de Josué, seis dias de uma volta,
o sétimo dia com sete voltas, o grito, as trombetas e as muralhas caindo. A turma só observa. Versículo da Lumi: "O Senhor é a minha força" (Êxodo 15:2).
O src/ep19/tempo.ts usa os índices das falas: ao acrescentar, ponha no fim da cena."""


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
    "J": ("antonio", "-6%", 0.9),     # Josué (voz adulta, mais grave)
}

ROTEIRO = [
    ("musica", "abertura"),
    ("casa", [
        ("N", "Naquele dia, a turma estava construindo um castelo de blocos no quintal."),
        ("M", "Eu quero colocar a torre lá em cima agora! Pra que esperar a base ficar pronta?"),
        ("L", "Miguel, calma! Primeiro a gente precisa construir a base, bloco por bloco."),
        ("M", "Mas isso demora demais! Eu vou colocar a torre já!"),
        ("N", "E então a torre balançou, balançou... e caiu tudo no chão!"),
        ("E", "Ai, Miguel! Agora a gente tem que começar tudo de novo!"),
        ("M", "Foi mal... Eu devia ter esperado."),
        ("L", "Sabe de uma história da Bíblia sobre esperar e obedecer direitinho, mesmo quando parece estranho? A história de Jericó!"),
        ("E", "Jericó? Que cidade é essa?"),
        ("L", "Uma cidade com muralhas enormes! Vamos ver de pertinho? Coloca o seu boné de aventureiro e pega a mochila!"),
        ("N", "A Lumi abriu a Bíblia no livro de Josué, capítulo seis, e acendeu a sua lanterna em cima da página."),
        ("L", "A Bíblia diz: lâmpada para os meus pés é a tua palavra. Segura firme, turma!"),
        ("N", "A luz ficou forte, cada vez mais forte... e a turma foi parar dentro da história!"),
    ]),
    ("marcha", [
        ("E", "Uau! Olha que muralha enorme! Ainda bem que eu trouxe a mochila!"),
        ("M", "E eu o meu boné de aventureiro! Nunca vi uma cidade tão alta!"),
        ("N", "Era a cidade de Jericó. Ela estava rigorosamente fechada por causa dos filhos de Israel: ninguém saía, e ninguém entrava."),
        ("N", "Então o Senhor disse a Josué: eu entreguei Jericó nas suas mãos. E deu um plano diferente de tudo."),
        ("N", "Durante seis dias, os homens de guerra iam rodear a cidade, uma vez por dia."),
        ("N", "Sete sacerdotes iriam na frente da arca da aliança, cada um com uma trombeta feita de chifre de carneiro."),
        ("L", "Olha a arca! Ela é toda dourada!"),
        ("N", "E o povo recebeu uma ordem de Josué:"),
        ("J", "Não gritareis, nem fareis ouvir a vossa voz, até o dia em que eu vos diga: gritai!"),
        ("M", "Nenhuma palavra? Nem um cochicho? Eu não aguentaria!"),
        ("N", "No primeiro dia, os homens armados foram na frente, depois os sacerdotes tocando as trombetas, depois a arca, e o povo atrás. Eles rodearam a cidade uma vez e voltaram para o acampamento."),
        ("E", "Só uma volta? E a muralha continua lá, inteirinha!"),
        ("L", "Mas eles obedeceram, mesmo sem ver nada acontecer."),
        ("N", "No segundo dia, rodearam a cidade outra vez. E no terceiro, no quarto, no quinto e no sexto dia, a mesma coisa: uma volta, e de volta para o acampamento."),
        ("M", "Seis dias! Eu já teria desistido no segundo!"),
        ("L", "É por isso que a paciência é tão importante, Miguel!"),
    ]),
    ("muralha", [
        ("N", "Chegou o sétimo dia. O povo madrugou, quando o sol começava a nascer."),
        ("N", "Naquele dia, eles rodearam a cidade não uma vez, mas sete vezes!"),
        ("E", "Sete voltas! Eu vou contar junto!"),
        ("N", "A primeira volta!"),
        ("N", "A segunda volta!"),
        ("N", "A terceira volta!"),
        ("N", "A quarta volta!"),
        ("N", "A quinta volta!"),
        ("N", "A sexta volta!"),
        ("N", "E na sétima volta, os sacerdotes tocaram as trombetas por muito tempo!"),
        ("J", "Gritai! Porque o Senhor vos tem dado a cidade!"),
        ("N", "Então o povo gritou com grande brado, as trombetas soaram, e o muro da cidade caiu!"),
        ("E", "As muralhas caíram! Olha só!"),
        ("M", "Elas desmoronaram sozinhas! Ninguém encostou nelas!"),
        ("L", "Foi o poder de Deus! Os muros enormes caíram porque o povo confiou e obedeceu!"),
        ("N", "O povo subiu à cidade, cada um em frente. E Josué cuidou de Raabe e de toda a família dela, que tinham ajudado os mensageiros de Israel. Deus cumpriu a sua promessa."),
        ("M", "Que bom que a Raabe e a família dela ficaram a salvo!"),
        ("L", "Turma, segura firme! Hora de voltar para casa!"),
    ]),
    ("volta", [
        ("N", "E a luz da lanterna trouxe a turma de volta para o quintal."),
        ("M", "Lumi... o povo obedeceu e esperou, e Deus fez o muro cair."),
        ("L", "Isso mesmo, Miguel! Obedecer e esperar o tempo de Deus traz as melhores surpresas."),
        ("M", "Eu devia ter esperado a base ficar pronta..."),
        ("E", "Vamos construir o castelo de novo, desta vez bloco por bloco?"),
        ("M", "Vamos! Com paciência, passo a passo!"),
        ("N", "É hora do Versículo da Lumi! Vamos repetir juntos?"),
        ("L", "O Senhor é a minha força. Êxodo, capítulo quinze, versículo dois."),
        ("E", "O Senhor é a minha força!"),
        ("M", "O Senhor é a minha força!"),
        ("N", "Quando a espera for longa, lembre: Deus é a sua força, e ele cumpre o que promete."),
        ("E", "Agora, vamos cantar o louvor das muralhas!"),
    ]),
    ("musica", "final"),
    ("tchau", [
        ("L", "Até logo, turminha! Gostou de visitar Jericó com a gente?"),
        ("E", "O Senhor é a minha força!"),
        ("M", "E na próxima história da Bíblia, você vem com a gente!"),
        ("L", "Até a próxima história!"),
    ]),
]

# (tipo, cena, índice da fala, atraso, ganho[, "fim"]). Amostras reais CC0 (Openverse) em canais/sons/biblioteca.
EFEITOS = [
    ("som:blocos-caindo:3", "casa", 4, 0.9, 0.6),
    ("subida", "casa", 12, 0.2, 0.6),
    ("pisca", "casa", 11, 0.4, 0.5),
    ("som:passos-areia:4", "marcha", 0, 0.2, 0.3),
    ("trombeta", "marcha", 10, 0.6, 0.4),
    ("trombeta", "muralha", 9, 0.3, 0.55),
    ("trombeta", "muralha", 9, 3.4, 0.55),
    ("som:aplausos:3", "muralha", 11, 1.0, 0.5),
    ("som:blocos-caindo:5", "muralha", 11, 2.2, 0.9),
    ("som:cascalho:5", "muralha", 11, 3.0, 0.6),
    ("subida", "muralha", 17, 0.4, 0.6),
    ("pega", "volta", 6, 0.2, 0.5),
]
PAUSAS = {("muralha", 3): 1.8, ("muralha", 4): 1.8, ("muralha", 5): 1.8, ("muralha", 6): 1.8, ("muralha", 7): 1.8, ("muralha", 8): 1.8, ("muralha", 9): 1.2, ("muralha", 10): 0.8, ("muralha", 11): 1.4, ("casa", 12): 1.2, ("muralha", 17): 1.0}

BPM = 116
MURALHAS = letra("""
Ei, turminha! Vem cantar!
O Senhor é a minha força! Minha força! Minha força!
Mão pra cima, louva a Deus! Uô, uô!
Sete voltas, tocou a trombeta!
Bate palma, bate o pé! Aleluia!
Josué obedeceu e a cidade rodeou
Seis dias de silêncio e no sétimo gritou
As trombetas tocaram e o povo gritou
As muralhas de Jericó caíram!
O Senhor é a minha força! Minha força! Minha força!
Mão pra cima, louva a Deus! Uô, uô!
Sete voltas, tocou a trombeta!
Bate palma, bate o pé! Aleluia!
Deus é fiel! Aleluia! Êêê!
""")
MUSICAS = {
    # A abertura usa só o começo (intro + 1º refrão); a final é a música inteira
    "abertura": {"letra": MURALHAS, "compassos": 14, "abre": 2, "duracao": 40.0, "arquivo": "muralhas"},
    "final": {"letra": MURALHAS, "compassos": 14, "abre": 2, "duracao": 88.0, "arquivo": "muralhas"},
}
ACORDES = {}
