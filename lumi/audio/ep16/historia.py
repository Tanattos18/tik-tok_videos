"""Episódio 16 (série "Lumi na Bíblia"): "A Arca de Noé" (Gênesis 6 a 9).
O Miguel constrói um castelo de blocos e os meninos da rua riem dele. A Lumi abre a Bíblia, acende a lanterna (Salmo 119:105) e a turma,
de turista (capa de chuva amarela e galochas), vê Noé e a família construírem a arca, os bichos entrarem de dois em dois, o Senhor fechar a
porta, a chuva de quarenta dias, a arca boiar e pousar no Ararate, a pomba com a folha de oliveira e o arco-íris da aliança. A turma só observa.
Versículo da Lumi: "Aquele que prometeu é fiel" (Hebreus 10:23). Contagem: 3 casais de bichos entrando.
O src/ep16/tempo.ts usa os índices das falas: ao acrescentar, ponha no fim da cena."""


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
}

ROTEIRO = [
    ("musica", "abertura"),
    ("casa", [
        ("N", "Naquela tarde, o Miguel estava construindo um castelo de blocos bem alto no quintal."),
        ("L", "Uau, Miguel! Que castelo gigante!"),
        ("M", "Os meninos da rua riram e disseram que ele vai cair... Eu fiquei com vontade de parar."),
        ("E", "Mas você já fez tanta coisa, Miguel! Não desiste!"),
        ("M", "É difícil continuar quando todo mundo ri..."),
        ("L", "Sabe de uma coisa? Tem uma história na Bíblia de um homem que construiu um barco gigante só porque Deus mandou!"),
        ("E", "Um barco gigante? Eu quero ver!"),
        ("L", "Vamos ver de pertinho?"),
        ("N", "A Lumi abriu a Bíblia no livro de Gênesis, capítulo seis, e acendeu a sua lanterna em cima da página."),
        ("L", "A Bíblia diz: lâmpada para os meus pés é a tua palavra. Segura firme, turma!"),
        ("N", "A luz ficou forte, cada vez mais forte... e a turma foi parar dentro da história!"),
    ]),
    ("arca", [
        ("E", "Uau! Olha o tamanho disso! Ainda bem que eu trouxe a minha capa de chuva amarela!"),
        ("M", "E as minhas galochas! Olha, Lumi! Que barco enorme!"),
        ("N", "Era a arca. Naquele tempo, as pessoas faziam coisas ruins, mas Noé era um homem justo e andava com Deus."),
        ("L", "É o Noé! Ele tem uma barba branquinha!"),
        ("N", "Deus disse a Noé: Faça uma arca de madeira, com três andares, uma porta ao lado e uma janela no alto."),
        ("E", "Três andares! É um prédio que flutua!"),
        ("N", "E Noé fez tudo como o Senhor tinha mandado. Ele e os seus filhos, Sem, Cam e Jafé, cortaram e martelaram a madeira, dia após dia."),
        ("M", "É muito maior que o meu castelo!"),
        ("N", "Então Deus disse: Vou mandar uma chuva sobre a terra. Entre na arca com a sua família e leve os animais, de dois em dois."),
        ("L", "Mas não tem nenhuma nuvem no céu..."),
        ("N", "Mesmo assim, Noé acreditou em Deus e fez tudo o que ele mandou."),
        ("M", "Ele confiou mesmo sem ver a chuva..."),
        ("N", "Quando a arca ficou pronta, os animais começaram a chegar. Eles vinham de dois em dois, um macho e uma fêmea."),
        ("E", "Olha os elefantes! Dois elefantes!"),
        ("M", "Um casal de girafas! Dois casais de ovelhas! Três casais de leões!"),
        ("N", "E Noé, a sua esposa, os três filhos e as mulheres deles entraram na arca também."),
        ("L", "Cada um no seu lugarzinho!"),
        ("N", "Então o próprio Senhor fechou a porta da arca."),
        ("E", "Foi Deus quem fechou a porta! Ele cuida de todos!"),
        ("N", "Sete dias depois, as nuvens escureceram o céu."),
    ]),
    ("chuva", [
        ("N", "E a chuva começou a cair. Choveu quarenta dias e quarenta noites."),
        ("E", "Que chuva forte! Ainda bem que a gente está de capa!"),
        ("N", "A água foi subindo, subindo, e a arca começou a flutuar."),
        ("M", "A arca está boiando! Ela é um barco de verdade!"),
        ("N", "Lá dentro, Noé, a sua família e todos os animais estavam seguros."),
        ("L", "Eles estão sequinhos e protegidos!"),
        ("N", "Passou muito tempo. Mas Deus não se esqueceu de Noé nem dos animais, e mandou um vento para a água baixar."),
        ("E", "A chuva parou! Olha o solzinho!"),
        ("N", "E a arca pousou nas montanhas de Ararate."),
        ("M", "Parou em cima de uma montanha!"),
        ("N", "Noé soltou uma pomba. Ela voltou. Ele esperou mais sete dias e soltou de novo. Ao entardecer, a pomba voltou com uma folha nova de oliveira no bico."),
        ("L", "Uma folhinha de oliveira! A água já baixou!"),
        ("N", "Então Deus disse: Podem sair! E todos saíram da arca, uma espécie atrás da outra."),
        ("E", "Olha todos saindo! Que alegria!"),
        ("N", "Deus fez uma promessa: Nunca mais haverá um dilúvio para destruir a terra. E, como sinal da promessa, Deus colocou o seu arco nas nuvens."),
        ("M", "O arco-íris! Olha o arco-íris!"),
        ("L", "Deus cumpre o que promete!"),
        ("E", "Que lindo! Tem todas as cores!"),
        ("L", "Turma, segura firme! Hora de voltar para casa!"),
    ]),
    ("volta", [
        ("N", "E a luz da lanterna trouxe a turma de volta para o quintal."),
        ("M", "Lumi... O Noé construiu a arca sem ver a chuva, e Deus cumpriu tudo o que prometeu."),
        ("L", "Isso mesmo! Quando os outros riem, a gente continua confiando em Deus."),
        ("E", "Então termina o seu castelo, Miguel!"),
        ("M", "Vou terminar! Vocês me ajudam?"),
        ("L", "Claro! A gente vai junto!"),
        ("N", "É hora do Versículo da Lumi! Vamos repetir juntos?"),
        ("L", "Aquele que prometeu é fiel. Hebreus, capítulo dez, versículo vinte e três."),
        ("E", "Aquele que prometeu é fiel!"),
        ("M", "Aquele que prometeu é fiel!"),
        ("N", "Quando os outros rirem, lembre: Deus cumpre o que promete, até depois da maior chuva."),
        ("E", "Agora, vamos cantar o louvor da arca!"),
    ]),
    ("musica", "final"),
    ("tchau", [
        ("L", "Até logo, turminha! Gostou de entrar na arca com a gente?"),
        ("E", "Aquele que prometeu é fiel!"),
        ("M", "E na próxima história da Bíblia, você vem com a gente!"),
        ("L", "Até a próxima história!"),
    ]),
]

# (tipo, cena, índice da fala, atraso, ganho[, "fim"]). Amostras reais CC0 (Openverse) em canais/sons/biblioteca.
EFEITOS = [
    ("subida", "casa", 10, 0.2, 0.6),
    ("pisca", "casa", 9, 0.4, 0.5),
    ("som:passos-areia:4", "arca", 1, 0.2, 0.3),
    ("som:blocos-caindo:3", "arca", 6, 1.5, 0.35),
    ("som:blocos-caindo:3", "arca", 6, 6.0, 0.3),
    ("som:vaca-muu:2", "arca", 13, 0.2, 0.5),
    ("som:porco-oinc:2", "arca", 14, 0.6, 0.45),
    ("som:pintinhos-piu:3", "arca", 14, 3.0, 0.4),
    ("som:blocos-caindo:2", "arca", 17, 1.0, 0.7),
    ("vento", "arca", 19, 0.2, 0.4),
    ("som:chuveiro-agua:14", "chuva", 0, 0.0, 0.8),
    ("som:chuveiro-agua:10", "chuva", 2, 0.0, 0.6),
    ("som:ondas:6", "chuva", 3, 0.0, 0.5),
    ("som:gaivotas:4", "chuva", 7, 0.3, 0.5),
    ("som:aplausos:3", "chuva", 13, 0.5, 0.6),
    ("pisca", "chuva", 15, 0.2, 0.5),
    ("pisca", "chuva", 15, 1.2, 0.5),
    ("subida", "chuva", 18, 0.4, 0.6),
    ("pega", "volta", 7, 0.2, 0.5),
]
PAUSAS = {("arca", 17): 1.0, ("chuva", 0): 1.2, ("chuva", 14): 1.0, ("chuva", 18): 1.0, ("casa", 10): 1.2}

BPM = 116
ARCA = letra("""
Ei, turminha! Vem cantar!
Deus cumpre o que promete! Arca! Arca!
Dois a dois, os bichos vão! Uô, uô!
Mão pra cima, eu confio em Deus!
Bate palma, bate o pé! Aleluia!
Noé fez uma arca bem grande
Os bichos entraram de dois em dois
A chuva caiu e a arca boiou
E o arco-íris no céu brilhou!
Deus cumpre o que promete! Arca! Arca!
Dois a dois, os bichos vão! Uô, uô!
Mão pra cima, eu confio em Deus!
Bate palma, bate o pé! Aleluia!
Deus é fiel! Aleluia! Êêê!
""")
MUSICAS = {
    # A abertura usa só o começo (intro + 1º refrão); a final é a música inteira
    "abertura": {"letra": ARCA, "compassos": 14, "abre": 2, "duracao": 40.0, "arquivo": "arca"},
    "final": {"letra": ARCA, "compassos": 14, "abre": 2, "duracao": 88.0, "arquivo": "arca"},
}
ACORDES = {}
