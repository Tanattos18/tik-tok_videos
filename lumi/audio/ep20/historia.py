"""Episódio 20 (série bíblica "Lumi na Bíblia"): "O Nascimento de Jesus" (Lucas 2:1-20, versão ACF).
A Eloá só pensa nos presentes de Natal. A Lumi abre a Bíblia, acende a lanterna (Salmo 119:105) e a turma, de touca e cachecol (noite fria),
vê os pastores no campo, o anjo e o exército celestial, e depois o bebê Jesus na manjedoura. A turma só observa; o anjo é só luz e voz.
Versículo da Lumi: "Hoje vos nasceu o Salvador" (Lucas 2:11). O src/ep20/tempo.ts usa os índices das falas: ao acrescentar, ponha no fim da cena."""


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
    "A": ("antonio", "-2%", 1.0),     # voz do anjo (só a voz: Deus e os anjos sem rosto)
}

ROTEIRO = [
    ("musica", "abertura"),
    ("casa", [
        ("N", "Naquela tarde fria de dezembro, a turma estava no quintal, de touca e cachecol, enfeitando tudo para o Natal."),
        ("E", "Eu já escrevi a minha cartinha! Quero uma boneca, um patinete e um castelo de blocos gigante!"),
        ("M", "Eloá, o Natal não é só ganhar presente."),
        ("E", "Mas os presentes são a melhor parte!"),
        ("L", "Será? Hoje eu vou te mostrar o maior presente de Natal de todos."),
        ("E", "Maior que um castelo de blocos gigante?"),
        ("L", "Muito maior! Fica com a sua touca e o seu cachecol, que a noite lá é fria."),
        ("M", "Lá onde, Lumi?"),
        ("L", "Em Belém, na noite em que Jesus nasceu!"),
        ("E", "Uau! Eu vou ver o bebê Jesus?"),
        ("N", "A Lumi abriu a Bíblia no livro de Lucas, capítulo dois, e acendeu a sua lanterna em cima da página."),
        ("L", "A Bíblia diz: lâmpada para os meus pés é a tua palavra. Segura firme, turma!"),
        ("N", "A luz ficou forte, cada vez mais forte... e a turma foi parar dentro da história!"),
    ]),
    ("campo", [
        ("E", "Brrr! Que frio! Ainda bem que a gente trouxe touca e cachecol!"),
        ("M", "Olha quantas ovelhas! E aqueles homens em volta da fogueira!"),
        ("N", "Era a noite em que Jesus nasceu, perto da cidade de Belém. Havia ali pastores que guardavam o seu rebanho, vigiando de noite."),
        ("L", "Psiu! Vamos só observar, turma."),
        ("N", "De repente, um anjo do Senhor apareceu diante deles, e a glória do Senhor os cercou de luz. E eles tiveram grande temor."),
        ("E", "Que luz linda! Os pastores estão com medo!"),
        ("A", "Não temais, porque eis aqui vos trago novas de grande alegria, que serão para todo o povo."),
        ("A", "Pois hoje vos nasceu, na cidade de Davi, o Salvador, que é Cristo, o Senhor."),
        ("A", "E isto vos será por sinal: achareis o menino envolto em panos e deitado numa manjedoura."),
        ("N", "E, de repente, apareceu com o anjo uma multidão do exército celestial, louvando a Deus e dizendo:"),
        ("A", "Glória a Deus nas alturas, paz na terra, boa vontade para com os homens!"),
        ("M", "Uau! O céu inteiro está cantando!"),
        ("E", "Eu nunca vi tanta luz!"),
        ("N", "Quando os anjos foram para o céu, os pastores disseram uns aos outros: vamos até Belém, e vejamos isto que aconteceu."),
        ("N", "E foram apressadamente."),
    ]),
    ("estabulo", [
        ("N", "E acharam Maria, José, e o menino deitado numa manjedoura."),
        ("E", "Olha, Lumi... é o bebê Jesus! Ele é tão pequenininho!"),
        ("L", "Esse é o maior presente de Natal de todos: Deus enviou o seu Filho para nos salvar."),
        ("M", "E ele não nasceu num palácio. Nasceu num estábulo, com os bichinhos!"),
        ("N", "Os pastores contaram o que tinham ouvido sobre aquele menino, e todos os que ouviam se maravilhavam."),
        ("N", "Maria guardava todas estas coisas, conferindo-as em seu coração."),
        ("N", "E os pastores voltaram, glorificando e louvando a Deus por tudo o que tinham ouvido e visto."),
        ("E", "Eu pensei que o melhor do Natal eram os presentes... mas é o Jesus!"),
        ("L", "Turma, segura firme! Hora de voltar para casa!"),
    ]),
    ("volta", [
        ("N", "E a luz da lanterna trouxe a turma de volta para o quintal."),
        ("E", "Lumi... eu vou mudar a minha cartinha de Natal."),
        ("L", "Ah, é? E o que você vai pedir agora?"),
        ("E", "Nada! Eu vou agradecer a Deus por Jesus, e dar um abraço bem forte em vocês!"),
        ("M", "E eu vou dar um presente para quem precisa!"),
        ("L", "Esse é o verdadeiro presente de Natal!"),
        ("N", "É hora do Versículo da Lumi! Vamos repetir juntos?"),
        ("L", "Hoje vos nasceu o Salvador. Lucas, capítulo dois, versículo onze."),
        ("E", "Hoje vos nasceu o Salvador!"),
        ("M", "Hoje vos nasceu o Salvador!"),
        ("N", "Jesus é o maior presente que Deus deu para o mundo inteiro."),
        ("E", "Agora, vamos cantar o louvor de Belém!"),
    ]),
    ("musica", "final"),
    ("tchau", [
        ("L", "Até logo, turminha! Gostou de visitar Belém com a gente?"),
        ("E", "Feliz Natal!"),
        ("M", "E na próxima história da Bíblia, você vem com a gente!"),
        ("L", "Até a próxima história!"),
    ]),
]

# (tipo, cena, índice da fala, atraso, ganho[, "fim"]). Amostras reais CC0 (Openverse) em canais/sons/biblioteca.
EFEITOS = [
    ("subida", "casa", 12, 0.2, 0.6),
    ("pisca", "casa", 11, 0.4, 0.5),
    ("som:noite:6", "campo", 0, 0.2, 0.25),
    ("som:fogueira:5", "campo", 1, 0.2, 0.3),
    ("pisca", "campo", 4, 0.3, 0.5),
    ("subida", "campo", 4, 0.0, 0.4),
    ("pisca", "campo", 9, 0.8, 0.5),
    ("subida", "campo", 9, 1.0, 0.5),
    ("som:passos-areia:4", "campo", 14, 0.1, 0.3),
    ("pisca", "estabulo", 1, 0.2, 0.4),
    ("subida", "estabulo", 8, 0.4, 0.6),
    ("pega", "volta", 6, 0.2, 0.5),
]
PAUSAS = {("campo", 4): 1.0, ("campo", 8): 0.8, ("campo", 10): 2.4, ("campo", 14): 1.2, ("casa", 12): 1.2, ("estabulo", 0): 0.8, ("estabulo", 8): 1.0}

BPM = 116
BELEM = letra("""
Ei, turminha! Vem cantar!
Hoje vos nasceu o Salvador! Salvador! Salvador!
Mão pra cima, glória a Deus! Uô, uô!
Brilha a estrela em Belém!
Bate palma, bate o pé! Aleluia!
Os pastores de noite vigiavam o rebanho
Um anjo apareceu e a luz brilhou no campo
Não temais, nasceu Jesus, o presente de Deus
Deitadinho na manjedoura, o Salvador!
Hoje vos nasceu o Salvador! Salvador! Salvador!
Mão pra cima, glória a Deus! Uô, uô!
Brilha a estrela em Belém!
Bate palma, bate o pé! Aleluia!
Jesus é o presente! Aleluia! Êêê!
""")
MUSICAS = {
    # A abertura usa só o começo (intro + 1º refrão); a final é a música inteira
    "abertura": {"letra": BELEM, "compassos": 14, "abre": 2, "duracao": 40.0, "arquivo": "belem"},
    "final": {"letra": BELEM, "compassos": 14, "abre": 2, "duracao": 88.0, "arquivo": "belem"},
}
ACORDES = {}
