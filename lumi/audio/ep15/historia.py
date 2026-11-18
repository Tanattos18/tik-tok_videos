"""Episódio 15 (série "Lumi na Bíblia", 18/11/2026): "Jonas e o Grande Peixe" (Jonas 1 a 3).
A Eloá não quer arrumar o quarto quando a mãe pede. A Lumi abre a Bíblia, acende a lanterna (Salmo 119:105) e a turma, de
roupa de mergulho, máscara e pé de pato, vê Jonas fugir de Deus num navio, a tempestade, Jonas lançado ao mar, o grande
peixe que o engole, os três dias, a oração, o peixe deixando Jonas na praia e Nínive crendo em Deus. A turma só observa.
Versículo da Lumi: "Filho, obedeça a seus pais no Senhor" (Efésios 6:1). Contagem: um dia, dois dias, três dias.
O src/ep15/tempo.ts usa os índices das falas: ao acrescentar, ponha no fim da cena."""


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
    "L": ("francisca", "+2%", 1.10),  # Lumi (escolha do usuário em 16/11/2026)
    "E": ("francisca", "+4%", 1.2),   # Eloá, 7 anos
    "M": ("antonio", "+2%", 1.2),     # Miguel, 9 anos
    "J": ("antonio", "-6%", 0.9),     # Jonas (voz adulta, mais grave)
}

ROTEIRO = [
    ("musica", "abertura"),
    ("casa", [
        ("N", "Naquela tarde, a turma estava brincando no quintal."),
        ("N", "De repente, a mãe da Eloá chamou lá de dentro: Eloá, venha arrumar o seu quarto, por favor!"),
        ("E", "Ah, não! Eu não quero arrumar agora! Eu vou brincar mais um pouquinho!"),
        ("M", "Mas a mamãe pediu, Eloá."),
        ("E", "Depois eu arrumo. Ou talvez amanhã."),
        ("L", "Eloá, sabe de uma coisa? Tem uma história na Bíblia de um homem que também disse não quando Deus pediu uma coisa!"),
        ("E", "Um homem que disse não? E o que aconteceu com ele?"),
        ("L", "Ele foi parar na barriga de um peixe enorme! Vamos ver de pertinho? Hoje a gente vai mergulhar!"),
        ("N", "A Lumi abriu a Bíblia no livro de Jonas, capítulo um, e acendeu a sua lanterna em cima da página."),
        ("L", "A Bíblia diz: lâmpada para os meus pés é a tua palavra. Segura firme, turma!"),
        ("N", "A luz ficou forte, cada vez mais forte... e a turma foi parar dentro da história!"),
    ]),
    ("navio", [
        ("M", "Uau! Um porto! E a gente está de roupa de mergulho, de máscara e de pé de pato!"),
        ("E", "Que lindo! Olha quantos barcos!"),
        ("N", "Naquele tempo, o Senhor falou com um homem chamado Jonas: Vá à grande cidade de Nínive e avise o povo de lá que o que eles fazem é muito errado."),
        ("E", "Nínive? E o Jonas foi?"),
        ("N", "Não. Jonas não quis obedecer. Ele foi até o porto de Jope, pagou a passagem e entrou num navio que ia para Társis, bem longe, na direção contrária."),
        ("M", "Ele está fugindo de Deus! Olha o Jonas entrando no navio!"),
        ("L", "Mas ninguém consegue se esconder de Deus."),
        ("N", "O navio saiu pelo mar. Então o Senhor mandou um vento forte, e veio uma tempestade tão grande que o navio parecia que ia se quebrar."),
        ("E", "Que susto! As ondas estão enormes!"),
        ("N", "Os marinheiros ficaram com muito medo. Cada um pedia ajuda ao seu deus, e jogaram a carga ao mar para o navio ficar mais leve. E o Jonas? Estava lá embaixo, dormindo."),
        ("N", "O capitão foi acordar Jonas e disse: Levante-se! Peça ajuda ao seu Deus!"),
        ("J", "Eu temo o Senhor, o Deus do céu, que fez o mar e a terra. E eu estou fugindo dele. Peguem-me e joguem-me ao mar, e o mar vai se acalmar. A tempestade é por minha causa."),
        ("N", "Os marinheiros tentaram remar de volta para a terra, mas não conseguiram. Então oraram ao Senhor, pegaram Jonas e o lançaram ao mar."),
        ("N", "E, na mesma hora, o mar se acalmou."),
        ("M", "A tempestade parou! Mas e o Jonas?"),
        ("N", "Os marinheiros ficaram com muito respeito pelo Senhor."),
        ("L", "A gente só observa, turma. Vamos mergulhar para ver o que acontece!"),
    ]),
    ("fundo", [
        ("N", "Debaixo d'água, tudo ficou azul e quietinho."),
        ("E", "Que lindo! Quanto peixinho colorido!"),
        ("N", "E o Senhor mandou um grande peixe."),
        ("M", "Olha o tamanho daquele peixe! Será que é uma baleia?"),
        ("L", "A Bíblia diz que é um grande peixe. Silêncio, turma!"),
        ("N", "O grande peixe abriu a boca... e engoliu Jonas!"),
        ("E", "Ai! Engoliu o Jonas inteirinho!"),
        ("N", "E Jonas ficou três dias e três noites dentro do peixe."),
        ("M", "Um dia... dois dias... três dias! Que tempão!"),
        ("N", "Lá dentro, Jonas lembrou de Deus e orou."),
        ("J", "Na minha aflição eu clamei ao Senhor, e ele me respondeu! A salvação vem do Senhor!"),
        ("L", "Ele pediu ajuda a Deus! E Deus ouviu!"),
        ("N", "Então o Senhor falou com o peixe, e o peixe levou Jonas até a praia e o vomitou em terra seca."),
        ("E", "Hihi! O peixe botou o Jonas para fora! Na terra seca!"),
    ]),
    ("ninive", [
        ("N", "Então o Senhor falou com Jonas pela segunda vez: Levante-se, vá a Nínive e diga o que eu mandar."),
        ("M", "Será que agora ele vai obedecer?"),
        ("N", "Desta vez, Jonas obedeceu. Ele se levantou e foi para Nínive, uma cidade enorme."),
        ("E", "Olha que cidade gigante! Tem muita, muita gente!"),
        ("N", "Jonas andou pela cidade e avisou todo mundo: Daqui a quarenta dias, Nínive será destruída."),
        ("N", "E o povo de Nínive creu em Deus. Eles ficaram tristes pelo que tinham feito e se vestiram de pano de saco."),
        ("N", "Até o rei se levantou do trono, vestiu pano de saco e mandou todo mundo parar de fazer o mal e clamar a Deus."),
        ("L", "Eles pediram perdão de verdade!"),
        ("N", "E Deus viu que eles tinham mudado de caminho, e não mandou o castigo que tinha dito."),
        ("E", "Que bom! Deus perdoou todo mundo!"),
        ("M", "Deus ouviu o Jonas, e ouviu o povo também. Deus é muito paciente!"),
        ("L", "Turma, segura firme! Hora de voltar para casa!"),
    ]),
    ("volta", [
        ("N", "E a luz da lanterna trouxe a turma de volta para o quintal."),
        ("E", "Lumi... o Jonas disse não, e tudo deu errado."),
        ("L", "Isso mesmo! Mas quando ele obedeceu, Deus ajudou. Obedecer a Deus e aos pais faz bem pra gente."),
        ("E", "Eu vou arrumar o meu quarto agora mesmo! A mamãe pediu e eu fiquei com preguiça."),
        ("M", "Eu ajudo você, Eloá!"),
        ("L", "Que bom! Obedecer é um jeito de amar."),
        ("N", "É hora do Versículo da Lumi! Vamos repetir juntos?"),
        ("L", "Filho, obedeça a seus pais no Senhor. Efésios, capítulo seis, versículo um."),
        ("E", "Filho, obedeça a seus pais no Senhor!"),
        ("M", "Filho, obedeça a seus pais no Senhor!"),
        ("N", "Quando a gente obedece, o coração fica leve e a casa fica feliz."),
        ("E", "Agora, vamos cantar o louvor da obediência!"),
    ]),
    ("musica", "final"),
    ("tchau", [
        ("L", "Até logo, turminha! Gostou de mergulhar com a gente?"),
        ("E", "Filho, obedeça a seus pais no Senhor!"),
        ("M", "E na próxima história da Bíblia, você vem com a gente!"),
        ("L", "Até a próxima história!"),
    ]),
]

# (tipo, cena, índice da fala, atraso, ganho[, "fim"]). Amostras reais CC0 (Openverse) em canais/sons/biblioteca.
EFEITOS = [
    ("subida", "casa", 10, 0.2, 0.6),
    ("pisca", "casa", 9, 0.4, 0.5),
    ("som:ondas:8", "navio", 0, 0.0, 0.5),
    ("som:gaivotas:5", "navio", 1, 0.0, 0.4),
    ("chuva", "navio", 7, 1.5, 0.5),
    ("vento", "navio", 7, 1.0, 0.7),
    ("trovao", "navio", 7, 5.0, 0.6),
    ("trovao", "navio", 9, 2.0, 0.6),
    ("som:splash", "navio", 12, 3.2, 0.8),
    ("pisca", "navio", 13, 0.4, 0.4),
    ("som:ondas:6", "fundo", 0, 0.0, 0.4),
    ("som:pop", "fundo", 1, 0.5, 0.4),
    ("som:pop", "fundo", 5, 2.0, 0.5),
    ("pega", "fundo", 5, 3.0, 0.6),
    ("pisca", "fundo", 8, 0.3, 0.4),
    ("pisca", "fundo", 8, 1.3, 0.4),
    ("pisca", "fundo", 8, 2.3, 0.4),
    ("som:splash", "fundo", 12, 3.4, 0.8),
    ("som:aplausos:3", "ninive", 9, 0.5, 0.5),
    ("subida", "ninive", 11, 0.4, 0.6),
    ("pega", "volta", 7, 0.2, 0.5),
]
PAUSAS = {("navio", 7): 1.2, ("navio", 12): 1.0, ("navio", 13): 0.8, ("fundo", 5): 1.0, ("fundo", 12): 1.0, ("casa", 10): 1.2, ("ninive", 11): 1.0}

BPM = 116
OBEDECER = letra("""
Ei, turminha! Vem cantar!
Obedecer é bom demais! Bom demais! Bom demais!
Mão pra cima, louva a Deus! Uô, uô!
Escuto o papai, escuto a mamãe!
Bate palma, bate o pé! Aleluia!
O Jonas fugiu e o mar balançou
Um peixe bem grande o Jonas engoliu
Ele orou a Deus e Deus escutou
Obedeço com alegria e o meu coração sorriu!
Obedecer é bom demais! Bom demais! Bom demais!
Mão pra cima, louva a Deus! Uô, uô!
Escuto o papai, escuto a mamãe!
Bate palma, bate o pé! Aleluia!
Deus é fiel! Aleluia! Êêê!
""")
MUSICAS = {
    # A abertura usa só o começo (intro + 1º refrão); a final é a música inteira
    "abertura": {"letra": OBEDECER, "compassos": 14, "abre": 2, "duracao": 40.0, "arquivo": "obedecer"},
    "final": {"letra": OBEDECER, "compassos": 14, "abre": 2, "duracao": 88.0, "arquivo": "obedecer"},
}
ACORDES = {}
