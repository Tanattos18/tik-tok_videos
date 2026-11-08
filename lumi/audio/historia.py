"""Roteiro de "Lumi e a Estrelinha": personagem própria, mundo de blocos, texto e músicas originais.
Só a Lumi e a narradora falam; a Estrelinha responde piscando. Outros personagens entram em episódios futuros.
Cena: (id, [linhas]) e cada linha é (personagem, texto). Músicas entram entre as cenas.
O gerar.py liga efeitos a índices de fala (queda 2, lagoa 3-5, morro 0 e 9, ceu 2, floresta 3): mantenha a ordem."""

# personagem: (voz do Edge, velocidade, afinação)
VOZES = {
    "N": ("francisca", "-4%", 1.0),   # narradora
    "L": ("thalita", "+0%", 1.14),    # Lumi
}

ROTEIRO = [
    ("musica", "tema"),
    ("casa", [
        ("N", "Era uma vez um mundo todo feito de blocos, onde a noite era azul e as árvores eram quadradinhas."),
        ("N", "Lá morava Lumi, uma menina que adorava construir."),
        ("L", "Oi! Eu sou a Lumi! Esta casinha, fui eu que fiz! Quer ver a minha lanterna?"),
        ("N", "Lumi respirou fundo, apertou o botão, e a lanterna acendeu."),
        ("N", "Era uma luz bem pequenininha."),
        ("L", "Ah, é tão pequena... Com esta luzinha, eu não enxergo quase nada."),
        ("N", "E Lumi tinha um segredo. Ela tinha um pouquinho de medo do escuro."),
    ]),
    ("queda", [
        ("N", "Naquela noite, enquanto olhava para o céu, Lumi viu uma coisa diferente."),
        ("L", "Olha! O que é aquilo lá em cima?"),
        ("N", "Uma estrelinha escorregou do céu, fez uma curva bem grande, e caiu no meio da floresta."),
        ("L", "Ela caiu! Ela caiu! Eu preciso ajudar!"),
        ("N", "E lá foi Lumi, correndo o mais rápido que podia."),
    ]),
    ("clareira", [
        ("N", "Na clareira, entre as flores, estava a estrelinha, bem quietinha."),
        ("L", "Oi, Estrelinha! Não fica triste. Eu sou a Lumi!"),
        ("N", "A estrelinha não falava com palavras. Ela só sabia piscar. Pisca, pisca."),
        ("L", "Você quer voltar para o céu, não é?"),
        ("N", "A estrelinha piscou duas vezes. Isso queria dizer sim."),
        ("L", "Então vamos juntas! Eu levo você de volta."),
        ("N", "Lumi sentiu um frio na barriga. A floresta era muito grande e muito escura."),
        ("N", "Mas ela chamou a Estrelinha para perto, e as duas partiram."),
    ]),
    ("lagoa", [
        ("N", "Logo elas chegaram a uma lagoa. Como é que elas iam passar?"),
        ("L", "Já sei! Eu construo o caminho! É só colocar um bloco de cada vez!"),
        ("N", "Lumi abriu a mochila e pegou os seus blocos. Mas tem que contar direitinho. Conta comigo?"),
        ("L", "Um bloco! Pula!"),
        ("L", "Dois blocos! Pula!"),
        ("L", "Três blocos! E pula!"),
        ("L", "Conseguimos! Você contou direitinho! Obrigada!"),
        ("L", "Agora, vamos! Eu adoro uma aventura!"),
        ("N", "E, para o caminho ficar mais alegre, Lumi começou a cantar. E alguém veio ouvir."),
    ]),
    ("musica", "conta"),
    ("arvore", [
        ("N", "Os vagalumes da floresta voltaram para casa, e Lumi chegou à árvore mais velha de todas."),
        ("L", "Olha lá! Aquele morro é o mais alto! De lá, o céu fica pertinho!"),
        ("N", "Mas o morro era muito escuro. Elas iam precisar de muita luz."),
        ("L", "Mas a minha luz é tão pequena..."),
        ("N", "Então, a Estrelinha piscou bem devagar, como quem diz uma coisa importante."),
        ("N", "Uma luz pequena não é uma luz fraca. É só uma luz que ainda não encontrou as amigas."),
        ("L", "Será?"),
        ("N", "Lumi não entendeu muito bem. Mas guardou aquilo no coração."),
    ]),
    ("morro", [
        ("N", "O morro era alto, e cada vez mais escuro."),
        ("N", "O vento soprava. Uuuuuh."),
        ("N", "E o brilho da Estrelinha estava ficando cada vez mais fraquinho."),
        ("N", "Lumi estava com medo. Muito medo. Mas olhou para a amiga, e respirou fundo."),
        ("L", "Eu estou com medo. Mas eu vou mesmo assim."),
        ("N", "Sabe, ser corajoso é isso. É ter medo e continuar."),
        ("N", "Ela ergueu a sua lanterna, o mais alto que conseguiu."),
        ("N", "E, lá no fundo da floresta, os vagalumes viram aquela luzinha."),
        ("N", "E vieram ajudar."),
        ("N", "Primeiro veio um vagalume. Depois vieram dois. Depois cinco. Depois, muitos, muitos, muitos!"),
    ]),
    ("ceu", [
        ("N", "Todas as luzinhas se juntaram, e o morro inteiro acendeu."),
        ("L", "Nossa... Todo mundo junto parece um céu!"),
        ("N", "E, com a força de toda aquela luz, a Estrelinha começou a subir."),
        ("L", "Olha! Ela está brilhando de novo!"),
        ("N", "Ela subiu, subiu, subiu, e voltou para o seu lugar, lá no alto."),
        ("N", "E, lá de cima, ela piscou duas vezes. Isso queria dizer obrigada."),
        ("L", "Tchau, Estrelinha!"),
        ("N", "E, desde aquela noite, Lumi nunca mais teve vergonha da sua luz."),
        ("N", "Porque toda luz pequena ajuda. E, quando a gente se junta, nenhum escuro é grande demais."),
    ]),
    ("musica", "final"),
    ("boanoite", [
        ("L", "Boa noite! Na próxima historinha, eu vou encontrar um amigo novo. Até lá!"),
    ]),
]

BPM = 100
# Letras: (palavra, batida inicial, duração em batidas, nota MIDI). Compasso de 4 batidas.
TEMA = [
    ("Pisca", 0, 1, 67), ("pisca", 1, 1, 67), ("luz", 2, 1, 69), ("pequena", 3, 3, 72),
    ("brilha", 8, 1, 72), ("brilha", 9, 1, 71), ("sem", 10, 1, 69), ("parar", 11, 3, 67),
    ("Lumi", 16, 2, 64), ("anda", 18, 1, 65), ("na", 19, 1, 67), ("floresta", 20, 3, 69),
    ("vem", 24, 1, 67), ("comigo", 25, 2, 65), ("passear", 27, 3, 64),
    ("Pisca", 32, 1, 67), ("pisca", 33, 1, 67), ("luz", 34, 1, 69), ("pequena", 35, 3, 72),
    ("toda", 40, 1, 72), ("noite", 41, 1, 71), ("vai", 42, 1, 69), ("brilhar", 43, 3, 67),
    ("uma", 48, 1, 65), ("luz", 49, 1, 67), ("sozinha", 50, 2, 69), ("é", 52, 1, 67),
    ("pouquinha", 53, 2, 65), ("juntas", 56, 1, 64), ("vão", 57, 1, 62), ("iluminar", 58, 4, 60),
]
CONTA = [
    ("Um", 0, 1, 60), ("vagalume", 1, 3, 64), ("acendeu", 4, 3, 67),
    ("Dois", 8, 1, 62), ("vagalumes", 9, 3, 65), ("acenderam", 12, 3, 69),
    ("Três", 16, 1, 64), ("vagalumes", 17, 3, 67), ("na", 20, 1, 72), ("escuridão", 21, 3, 71),
    ("Quatro", 24, 1, 69), ("cinco", 25, 1, 67), ("pisca", 26, 1, 65), ("pisca", 27, 1, 62), ("não", 28, 1, 64), ("tem", 29, 1, 62), ("medo", 30, 2, 60),
    ("Um", 32, 1, 60), ("passinho", 33, 3, 64), ("de", 36, 1, 65), ("cada", 37, 1, 67), ("vez", 38, 2, 69),
    ("Dois", 40, 1, 62), ("passinhos", 41, 3, 65), ("já", 44, 1, 69), ("são", 45, 1, 67), ("três", 46, 2, 65),
    ("Quem", 48, 1, 64), ("tem", 49, 1, 65), ("amigo", 50, 2, 67), ("do", 52, 1, 69), ("lado", 53, 2, 67),
    ("nunca", 56, 1, 65), ("está", 57, 1, 64), ("sozinho", 58, 4, 60),
]
MUSICAS = {
    "tema": {"letra": TEMA, "compassos": 16, "abre": 2},
    "conta": {"letra": CONTA, "compassos": 16, "abre": 1},
    "final": {"letra": TEMA, "compassos": 16, "abre": 2},
}
ACORDES = {
    "tema": ["C", "C", "F", "C", "F", "G", "C", "G", "C", "C", "F", "C", "F", "G", "C", "C"],
    "conta": ["C", "C", "G", "G", "F", "G", "C", "G", "C", "C", "G", "G", "F", "G", "C", "C"],
    "final": ["C", "C", "F", "C", "F", "G", "C", "G", "C", "C", "F", "C", "F", "G", "C", "C"],
}
