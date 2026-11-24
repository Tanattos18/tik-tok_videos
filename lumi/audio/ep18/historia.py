"""Episódio 18 (série bíblica "Lumi na Bíblia"): "Daniel na Cova dos Leões" (Daniel 6, versão ACF).
A turma esquece de orar antes de dormir. A Lumi abre a Bíblia, acende a lanterna (Salmo 119:105) e a turma, de turista
(capacete de explorador e lanterna), vê o rei Dario, a inveja dos príncipes, a lei que proíbe orar, Daniel orando três vezes
ao dia de janelas abertas, a cova, a pedra selada, a noite, o anjo fechando a boca dos leões e Daniel saindo sem arranhão.
A turma só observa. Versículo da Lumi: "Orai sem cessar" (1 Tessalonicenses 5:17).
O src/ep18/tempo.ts usa os índices das falas: ao acrescentar, ponha no fim da cena."""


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
    "O": ("antonio", "-6%", 0.9),     # Daniel (voz adulta, mais grave)
    "R": ("antonio", "-10%", 0.85),   # rei Dario (voz adulta, ainda mais grave e lenta)
}

ROTEIRO = [
    ("musica", "abertura"),
    ("casa", [
        ("N", "Naquele dia, a turma brincou no quintal o dia inteirinho, até chegar a hora de dormir."),
        ("L", "Gente, já é hora de dormir! Vamos para a cama!"),
        ("M", "Eu já escovei os dentes! Vou direto dormir!"),
        ("E", "Ué, e a nossa oração? A gente esqueceu de orar de novo!"),
        ("M", "Ah... eu estou com tanto sono. Amanhã eu oro, pode ser?"),
        ("L", "Sabe de uma coisa? Tem uma história na Bíblia de um homem que orava todos os dias, mesmo quando orar era proibido!"),
        ("E", "Proibido? Quem proibiu de orar?"),
        ("L", "Vamos ver de pertinho? Segura o seu capacete de explorador!"),
        ("N", "A Lumi abriu a Bíblia no livro de Daniel, capítulo seis, e acendeu a sua lanterna em cima da página."),
        ("L", "A Bíblia diz: lâmpada para os meus pés é a tua palavra. Segura firme, turma!"),
        ("N", "A luz ficou forte, cada vez mais forte... e a turma foi parar dentro da história!"),
    ]),
    ("palacio", [
        ("E", "Uau! Que palácio enorme! Ainda bem que eu trouxe o meu capacete de explorador!"),
        ("M", "E eu trouxe a lanterna! Olha quanta gente chique!"),
        ("N", "Era o reino do rei Dario. Ele escolheu muitos príncipes e três presidentes para ajudar a cuidar do reino."),
        ("N", "Um desses presidentes era Daniel. Ele era honesto e fiel, e o rei gostava tanto dele que pensava em deixá-lo cuidando de todo o reino."),
        ("L", "Olha o Daniel! Ele tem cara de bondoso!"),
        ("N", "Mas os outros príncipes e presidentes ficaram com inveja. Eles procuraram algum erro em Daniel, mas não acharam nenhum, porque ele era fiel."),
        ("M", "Ai, ai, que inveja feia!"),
        ("N", "Então eles inventaram um plano e foram falar com o rei. Disseram: durante trinta dias, quem fizer um pedido a qualquer deus, ou a qualquer homem, e não ao rei, vai ser jogado na cova dos leões."),
        ("E", "Cova dos leões?! Que susto!"),
        ("N", "O rei Dario assinou a lei. E, pela lei dos medos e dos persas, ninguém podia mudar uma lei assinada."),
        ("L", "E agora? O que o Daniel vai fazer?"),
        ("N", "Quando Daniel soube que a lei estava assinada, foi para a sua casa. No quarto dele, as janelas ficavam abertas, de frente para Jerusalém."),
        ("N", "E, três vezes por dia, Daniel se ajoelhava, orava e agradecia ao seu Deus, como sempre fez."),
        ("M", "Ele continuou orando, mesmo sabendo da lei!"),
        ("L", "Daniel não deixou de orar nem um dia!"),
        ("N", "Mas os homens invejosos foram espiar, e encontraram Daniel orando. Correram até o rei e contaram tudo."),
        ("N", "O rei Dario ficou muito triste, porque gostava de Daniel. Até o pôr do sol ele tentou salvar o amigo, mas a lei não podia ser mudada."),
        ("E", "Coitado do rei! Ele não queria isso!"),
        ("N", "Então o rei mandou levar Daniel até a cova dos leões. E disse a Daniel:"),
        ("R", "O teu Deus, a quem tu serves sempre, ele te livrará!"),
    ]),
    ("cova", [
        ("N", "A cova dos leões era um buraco bem fundo, com leões lá embaixo, e Daniel foi levado até lá."),
        ("M", "Eu estou tremendo só de olhar!"),
        ("L", "Mas olha o Daniel! Ele está de pé, bem calminho!"),
        ("N", "Então trouxeram uma pedra grande e colocaram na boca da cova. O rei selou a pedra com o seu anel, para ninguém mudar nada."),
        ("N", "O rei voltou para o palácio. Passou a noite sem comer, sem música, e o sono fugiu dele."),
        ("E", "O rei está tão preocupado com o Daniel..."),
        ("N", "E a noite ficou bem escura na cova dos leões."),
        ("M", "Olha os leões! Eles estão chegando perto do Daniel!"),
        ("N", "Mas Deus enviou o seu anjo, e o anjo fechou a boca dos leões!"),
        ("L", "Que luz linda! E os leões ficaram quietinhos!"),
        ("E", "Estão deitados, feito gatinhos!"),
        ("N", "Pela manhã, ao romper do dia, o rei levantou e foi correndo até a cova. A pedra foi tirada."),
        ("R", "Daniel, servo do Deus vivo! O teu Deus pôde livrar você dos leões?"),
        ("O", "Ó rei, vive para sempre! O meu Deus enviou o seu anjo e fechou a boca dos leões. Eles não me fizeram nenhum mal!"),
        ("N", "O rei ficou muito feliz e mandou tirar Daniel da cova. E não havia nenhum arranhão em Daniel, porque ele confiou no seu Deus."),
        ("M", "Nenhum arranhão! Nem um!"),
        ("E", "Deus cuidou do Daniel!"),
        ("N", "Então o rei Dario escreveu para todos os povos: o Deus de Daniel é o Deus vivo, que salva e que livra."),
        ("L", "Turma, segura firme! Hora de voltar para casa!"),
    ]),
    ("volta", [
        ("N", "E a luz da lanterna trouxe a turma de volta para o quintal."),
        ("M", "Lumi... o Daniel orou mesmo com medo, e Deus cuidou dele."),
        ("L", "Isso mesmo! Orar é conversar com Deus, e ele sempre escuta a gente."),
        ("E", "E a gente quase esqueceu de orar!"),
        ("M", "Vamos orar agora, juntos?"),
        ("L", "Vamos! Obrigada, Deus, por este dia e por cuidar da gente. Amém!"),
        ("N", "É hora do Versículo da Lumi! Vamos repetir juntos?"),
        ("L", "Orai sem cessar. Primeira Tessalonicenses, capítulo cinco, versículo dezessete."),
        ("E", "Orai sem cessar!"),
        ("M", "Orai sem cessar!"),
        ("N", "Quando der sono, quando der medo, ou quando estiver tudo bem, lembre: Deus ouve a sua oração."),
        ("E", "Agora, vamos cantar o louvor da oração!"),
    ]),
    ("musica", "final"),
    ("tchau", [
        ("L", "Até logo, turminha! Gostou de visitar o Daniel com a gente?"),
        ("E", "Orai sem cessar!"),
        ("M", "E na próxima história da Bíblia, você vem com a gente!"),
        ("L", "Até a próxima história!"),
    ]),
]

# (tipo, cena, índice da fala, atraso, ganho[, "fim"]). Amostras reais CC0 (Openverse) em canais/sons/biblioteca.
EFEITOS = [
    ("subida", "casa", 10, 0.2, 0.6),
    ("pisca", "casa", 9, 0.4, 0.5),
    ("som:passos-areia:4", "palacio", 0, 0.2, 0.3),
    ("vento", "cova", 6, 0.0, 0.5),
    ("pisca", "cova", 8, 0.3, 0.6),
    ("subida", "cova", 8, 0.0, 0.4),
    ("som:aplausos:3", "cova", 16, 0.5, 0.5),
    ("subida", "cova", 18, 0.4, 0.6),
    ("pega", "volta", 7, 0.2, 0.5),
]
PAUSAS = {("cova", 6): 1.2, ("cova", 8): 1.2, ("cova", 11): 1.0, ("casa", 10): 1.2, ("cova", 18): 1.0}

BPM = 116
ORACAO = letra("""
Ei, turminha! Vem cantar!
Eu oro sempre! Oro todo dia! Oro todo dia!
Mão pra cima, louva a Deus! Uô, uô!
Orai sem cessar, Deus me escuta!
Bate palma, bate o pé! Aleluia!
Daniel orava de joelhos no chão
Mesmo com a lei, ele orou de coração
Os leões rugiram, mas Deus protegeu
A boca dos leões se fechou!
Eu oro sempre! Oro todo dia! Oro todo dia!
Mão pra cima, louva a Deus! Uô, uô!
Orai sem cessar, Deus me escuta!
Bate palma, bate o pé! Aleluia!
Deus é fiel! Aleluia! Êêê!
""")
MUSICAS = {
    # A abertura usa só o começo (intro + 1º refrão); a final é a música inteira
    "abertura": {"letra": ORACAO, "compassos": 14, "abre": 2, "duracao": 40.0, "arquivo": "oracao"},
    "final": {"letra": ORACAO, "compassos": 14, "abre": 2, "duracao": 88.0, "arquivo": "oracao"},
}
ACORDES = {}
