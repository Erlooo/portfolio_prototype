# Esquina: protótipo (v0.8, 29/11/2026)

Portfólio jogável do herllon.com. Direção de arte em `../direcao-de-arte-rua-3d.md`.

## Como abrir

```
python -m http.server 8765 --bind 0.0.0.0
```

No computador: http://localhost:8765. No celular, na mesma rede Wi-Fi: http://IP-DO-COMPUTADOR:8765 (o Firewall do Windows precisa liberar o Python em redes privadas). Precisa de internet: Three.js 0.170.0, a fonte DotGothic16 e as imagens dos cases vêm de fora.

## O que tem na v0.3

- **Quarteirão em volta, sem fim de rua.** Rua em anel ao redor de um quarteirão, com prédios dos dois lados, quatro faixas de pedestre, postes e fios.
- **Vida na rua.** Cinco carros em duas mãos (param se o jogador ou outro carro estiver na frente), oito pedestres nas calçadas, nuvens, telão com os números dos cases trocando na batida, neons e caixas de som pulsando.
- **Sete histórias com conteúdo de produção (herllon.com):** Mika (Pix e BACEN), Seu Jorge (Smart Checkout), DJ Kumo (apresentação e rádio), Rina (Card Issuing), Sr. Takeda (Bradesco Seguros), Dona Célia (Crypto Checkout Zona Sul), Taro (WarTable). Cada uma tem cenário próprio: máquina de venda, caixa de energia, caixas de som, caixa eletrônico, carro parado com pisca-alerta, balcão do mercado com QR, cavalete da loja de hobby.
- **Minimapa** com as histórias em rosa e o contador "Histórias x/7".
- **Personagens polidos:** cabeça esférica com rosto pintado em pixel (32 px de rosto), joelhos e cotovelos, tronco com cintura, mãos com polegar, cabelos com franja e volume, saia, avental, colete, mochila, óculos, fones, objetos na mão. Caminhada com dobra de joelho, respiração e gesto ao falar.
- **Jogador baseado no avatar do herllon.com:** topete, óculos redondos e barba curta.
- **Câmera em terceira pessoa** com colisão (não atravessa prédios) e plano lateral na conversa.
- **`cases.html`** espelha a página inicial de produção: apresentação, "Como penso produto", os seis cards com números e imagens, depoimentos e contato. Cada card leva ao case completo no herllon.com.

Testado com Playwright (Chromium): andar, conversar, contador, CTA, carros andando, sem erros no console.

## Becos com história própria (30/11/2026)

- **Cada beco conta uma coisa.** Os quatro becos deixaram de ser cópias (mesmo tijolo grafitado, lixeira, caixas e varal) e ganharam tema, piso, parede do fundo, luz e objetos próprios, tudo desenhado em código (`TEMAS` dentro de `beco()`, tema escolhido em `CORTES`):
  - **Fundos de cozinha** (oeste): porta de serviço de aço com toldo e lâmpada fria, exaustor girando com gordura escorrida, azulejo branco, engradados de cerveja, botijão com a tubulação amarela de gás, banquinho de plástico, balde com rodo, poça com ralo e um sapo na beira.
  - **Muro do grafite** (leste): letreiro "ESQUINA" em letras de bolha, lambe-lambes, mural de pôr do sol no fundo, latas de spray, baldes de tinta, escada de alumínio, neon e varal de lâmpadas coloridas piscando.
  - **Ponto de entregas** (norte): porta de enrolar com a placa ENTREGAS, palete de pacotes, carrinho de carga, faixa zebrada no piso e câmera de segurança com led.
  - **Quintal dos moradores** (sul): piso vermelhão, janela com grade e floreira, porta com uma encomenda no capacho, vasos (espada-de-são-jorge, lata de tinta, costela-de-adão), samambaia, bicicleta, cadeira de plástico, dois varais balançando e um sapo entre os vasos.
- **Caixas de entrega com cara de Mercado Livre:** papelão pardo, fita amarela com selo oval azul, etiqueta de envio e envelopes amarelos, desenhados em código (`pacote()` e `envelope()`). Substituem `caixa_de_papelao.obj`, que saiu do pré-carregamento (o arquivo continua em `./modelos/`).
- **Tampa da lixeira:** ficava inclinada em dois eixos e atravessava o piso. Agora fica em pé, encostada na frente da lixeira aberta, com a base calculada pela caixa envolvente para tocar o chão.
- **Sapo de volta:** ele nascia dentro da pilha de caixas. Agora cada beco informa um ponto livre (`sapo` em `BECOS`): na beira da poça da cozinha, à direita de quem entra, e entre os vasos do quintal.
- **Animação leve** (`ANIM_BECOS`, desligada com movimento reduzido): hélice do exaustor, lâmpadas do grafite, roupa no varal e led da câmera.
- **O sorteio da cidade não muda:** o beco usa sorteio próprio e repete os 27 sorteios do beco antigo, então ele não altera prédios, cores e lojas do resto do quarteirão.

## Mapa aberto: duas saídas para os cases (30/11/2026)

- **O quarteirão deixou de ser um anel fechado.** Duas ruas saem dele em T, cortando as fileiras externas.
- **Leste, rua do túnel:** pista com calçadas e prédios dos dois lados, passa sob um viaduto de trem (o trem cruza a cada 26 s) e termina num túnel aberto no morro, com muro de arrimo, mato no alto e luzes no teto.
- **Norte, calçadão:** piso elevado de pedestres com portal na entrada, lojas dos dois lados, bandeirinhas, postes, canteiros e bancos. Termina na estação de metrô, com saguão iluminado e catracas. Quatro pedestres passaram a circular por ele.
- **Saídas:** ao encostar na boca do túnel ou no saguão do metrô, o jogo pergunta se a pessoa quer pular direto para os cases ("Ir para os cases" ou "Continuar andando"). Quem continua dá meia-volta. As placas "CASES" usam o rosa choque, reservado ao que é clicável.
- **Minimapa:** virou uma planta que acompanha o jogador, com prédio por prédio, calçadas, faixas de pedestre, faixa central, becos, a linha do trem, o morro e o túnel. As saídas pulsam em rosa e os carros aparecem em movimento.
- **Ajustes para abrir as ruas:** o beco leste foi para z 11 a 13,6, o telão ficou num prédio fixo de 8 de largura (x -16 a -8), dois postes e uma faixa de pedestre mudaram de lugar, e os prédios de fundo não nascem mais em cima das ruas novas.
- **Colisão:** a área caminhável agora é a união de retângulos (quarteirão, rua do túnel, calçadão, saguão e becos), em `AREAS`.

## Praça do calçadão refinada (30/11/2026)

- **Piso de pedra portuguesa em ondas**, com pedrinhas claras e escuras salpicadas (`texOndas`, via o novo parâmetro `topo` de `calcada`).
- **Portal:** pilares com base, anéis e capitel, viga dupla e placa "CALÇADÃO" com lâmpadas de marquise em volta.
- **Lampiões** (`lampiao`): base, fuste que afina, anel, colar, lanterna de vidro aceso com cantoneiras e chapéu.
- **Canteiros** (`canteiro`): concreto com borda, terra, flores, moitas e árvore com galhos e copa de seis volumes.
- **Bancos** (`banco`): pés e braços de ferro fundido, assento e encosto de ripas em dois tons de madeira, de costas para o canteiro.
- **Banca de jornal** perto da entrada, com vitrine de revistas, toldo, placa "BANCA", balcão e pilhas de jornal.
- **Gente na praça:** o senhor que andava pelas calçadas virou Seu Ademar, o jornaleiro, que conversa (tecla E) e lembra que o metrô leva aos cases. A conversa fica em `CONVERSAS` e não conta como história. A senhora sentada saiu do miolo e foi para a praça. Os pedestres do calçadão passam entre os bancos e a banca.

## Rádio: "Esquina, fim de tarde" (30/11/2026)

- **Tema original sintetizado no navegador** (Web Audio, sem arquivo de áudio): Fá maior, 96 BPM com swing leve, 32 compassos em ABAC, cerca de 80 s de loop. Substitui o loop de um compasso (bumbo em todo tempo e baixo quadrado).
- **Base ao ligar:** piano elétrico por FM, baixo triangular e chocalho.
- **Uma camada por história vista**, que entra na cabeça do compasso seguinte: aro, violão de náilon (Karplus-Strong), bumbo macio, vibrafone, flauta com a melodia, contracanto na seção B e, na sétima, o arranjo completo da seção C. O botão mostra o instrumento novo por 3 s ("Rádio: + violão").
- **Mixagem:** ambiência de sala curta, compressor e volume geral em `VOLUME_RADIO` (.4). O nível de cada canal fica em `NIVEL`, medido com ponderação K a 44,1 kHz e com o piano de referência: baixo +1,6 dB, flauta +1, vibrafone -2, bumbo -2, violão -3, aro como estalo e chocalho -15. A rádio liga no mesmo volume do loop antigo (-32 dB K) e cresce 3 dB até as 7 camadas: cada história muda o timbre, não o volume.
- **Sem estalos:** os ganhos de envelope nascem em zero (`zero()`). O padrão do Web Audio é 1, e a primeira amostra de cada nota passava com volume cheio.
- **Direção musical:** `../benchmark-ost-cidades.md`.
- **Teste:** `index.html?teste` expõe `window.__radio` para renderizar a faixa offline (`OfflineAudioContext`).

## O que mudou na v0.8

- **Troca completa dos modelos procedurais pelos modelos 3D em `./modelos/` (`.dae`, `.obj` e `.png`).**
- **Personagens com esqueleto (`SkinnedMesh` COLLADA) e texturas brasileiras (`*_br.png`):** diversidade real de tons de pele e roupas de rua brasileiras — DJ Kumo de **camisa rubro-negra do Flamengo** (`homem_jovem` + `djkumo_flamengo_br.png`), Seu Jorge com uniforme azul e faixa refletiva verde-limão de leiturista (`seujorge_br.png`), Dona Célia de uniforme vermelho e avental branco de mercado (`donacelia_br.png`), Mika (`mika_br.png`), Rina (`rina_br.png`), Sr. Takeda (`takeda_br.png`), Taro (`taro_br.png`), jogador (`herllon_br.png`), além de 14 pedestres (incluindo camisa canarinho da Seleção, uniforme laranja de gari/serviço urbano e uniforme escolar) e 2 moradores nas calçadas.
- **Animação conectada aos ossos reais dos `.dae`:** mapeamento automático dos `JOINT`s (`sid` → `Bone000`..`Bone010`), compensação de abertura de braço na pose base e preservação da caminhada, inércia, respiração e gestos de conversa.
- **Veículos em `.obj`:** os cinco carros em circulação (`carro_branco`, `carrinho_vermelho`, `caminhonete_amarela`, `carrinho_branco`, `caminhonete_azul`) e o carro parado do sinistro (`carro_vermelho` com pisca-alerta).
- **Bichos e objetos de rua:** **Cão Caçador** (`cachorro.dae` + `cao_cacador.png`) como NPC especial patrulhando a calçada do quarteirão (com trote nas 4 patas, marcador ciano e diálogo próprio, sem alterar o contador `0/7`), interação **pet the dog** (no cafuné do Cão Caçador e com `Carinho E` nos outros cachorros da rua: o jogador se agacha, afaga a cabeça do cão, o cão reage ao carinho e ao final sobem **corações 3D** facetados girando), cachorros (`cachorro.dae`) no konbini e na loja de hobby, sapos (`sapo.dae`) nos becos, gaivotas (`gaivota.dae`) bicando no chão e batendo asas no voo e no bando em V, gavião (`gaviao.dae`) planando no alto, máquinas de venda (`maquina_de_venda.obj`) no konbini e lixeiras abertas/fechadas (`lixeira*.obj`) + caixas de papelão (`caixa_de_papelao.obj`) nos becos.
- **Casas brasileiras no quarteirão:** dois prédios genéricos substituídos por casas no estilo PS1 da rua — uma **casa térrea com varanda** (`outS`, ao lado do beco quintal: telhado colonial de duas águas em telha cerâmica, telhadinho na varanda, caquinho vermelhão, mureta com grade e portãozinho nº 42, janelas de veneziana verde com floreiras, vasos e caixa d'água azul) e um **sobrado de 2 andares** (`outE`, na esquina da rua do túnel: portão de garagem ripado, entrada social nº 108 com toldo de telha, sacada com grade e plantas, fachada lateral para a rua do túnel e telhado colonial).
- **Filtro `NearestFilter` sem mipmaps e `MeshBasicMaterial`:** mantém o pixel aparente e a pintura de luz direto da textura, fiel à estética PS1.

## O que mudou na v0.7

- **Personagens com forma exagerada (larger than life).** Cada um tem um tipo de corpo próprio: herói, miúda, parrudo, varapau, esguia, idoso, redonda e baixinho. Os tipos mudam ombro, peito, cintura, quadril, comprimento de perna e braço, espessura dos membros, tamanho de mão, pé e cabeça, barriga e postura. Os pedestres sorteiam um tipo.
- **Mais detalhe nos modelos:** nariz em cunha, gola, cinto com fivela, manga bufante ou ombreira e punho, calçado grande separado com sola e cadarço pintado, mochila com bolso. O cabelo ganhou volume (rabo alto, coque com hashi, topete, crista espetada no DJ Kumo, cabelo longo com nuca), e o boné ganhou costeletas.
- **Cidade com profundidade.** Fachadas em quatro estilos (janela comum, faixa de escritório, pastilha e janela com cortina e vaso). Os prédios ganharam cornijas, pilares no térreo, sacadas com grade e roupa, letreiros em pé, último andar recuado, casa de máquinas, caixa d'água com pés, antenas e outdoors. Atrás do quarteirão há um anel de prédios médios com janelas, neon e luz piscando na antena, e depois um anel de torres na cor da névoa.
- **Quatro becos sem saída** nas quadras externas, com muro de tijolo grafitado, lixeira, caixotes, cano, lâmpada e varal. Dá para entrar andando.
- **Bichos:** gatos nos becos e na porta do konbini (abanam o rabo e olham para o jogador), um cachorro dormindo na loja de hobby (abana o rabo quando você chega) e pombos que bicam o chão e voam quando você se aproxima.
- **Céu pintado:** faixas posterizadas com pontilhado entre elas, sol com halo, nuvens de pixel em três distâncias (as mais próximas andam mais rápido) e um bando de aves em V.

## O que mudou na v0.6

- **Carros no mesmo padrão:** carroceria e cabine facetadas a partir do perfil lateral, com faróis, grade, portas, maçanetas, janelas com reflexo, lanternas e placa pintados; pneus de 8 lados. Postes, frutas, nuvens e caixas d'água também facetados.
- **Roupas que pareciam pele** (DJ Kumo, Dona Célia, mochila da Rina) trocadas de cor.
- **Batida só com a rádio ligada:** personagens não pulam mais na batida (parados só respiram); neons, caixas de som e o brilho do telão pulsam apenas com a rádio ligada.

Personagens refeitos do zero no formato de aventura 3D de PS1, a partir das regras medidas nos modelos de referência:
- **Peças rígidas de 4 a 8 lados**: membros finos e retos em caixa, tronco hexagonal com ombro largo, saia trapezoidal, mão em luva com polegar, canela e calçado na mesma peça. Adulto com cerca de 5,4 cabeças.
- **Cabeça angular de 8 lados** com queixo em ponta; casca de cabelo angular com a frente levantada; franja, olhos, óculos e barba pintados no rosto. Rabo, coque, topete, espetos, mechas, boné e fones como peças facetadas.
- **Sem luz calculada e sem contorno**: cada vista da peça já vem pintada no tom certo (frente, lados um tom abaixo, costas e base mais escuras, topo claro).
- **Marcador**: o contorno rosa virou um losango rosa girando acima de quem tem história (fica amarelo depois da conversa).
- **Rua no mesmo padrão**: materiais sem luz em tempo real, sombreamento assado por vértice numa direção fixa de sol, quinas vivas em todas as caixas, sem mapa de sombras e com sombra em disco sob personagens e carros.

## O que mudou na v0.5

Método de construção tirado da engenharia reversa dos NPCs de aventura 3D de PS1 (27 personagens analisados):
- **Peças rígidas** (pernas, coxas, quadril, tronco, braços, antebraços, mãos, cabeça, cabelo), como os originais, que têm cerca de 15 peças e 250 triângulos.
- **Proporção adulta**, cerca de 4,3 cabeças (os originais ficam entre 3,7 nas crianças e 5,5 nos adultos), mão grande em luva com dedos pintados e calçado mais comprido que a cabeça.
- **Rosto como desenho frontal**: a cabeça usa projeção por vista (frente, lado espelhado, costas, topo, baixo) num atlas, igual ao método original; o rosto é pintado de frente em 64x64 com olhos grandes, sombra dura e contorno do queixo, e a orelha fica pintada na vista lateral.
- **Roupa pintada em volta do corpo** com costuras laterais, dobras, gola e detalhe central (zíper, botões, listra).

## O que mudou na v0.4

- **Personagens na linguagem de formas de aventura 3D de PS1**: cerca de 3,5 cabeças de altura, cabeça grande com queixo afinando, braços e pernas grossos em cápsula, mãos em luva com polegar, botas grandes com cano e sola, cabelo em mechas sólidas (franja, topete, coroa espetada, rabo, coque).
- **Detalhe pintado, não modelado:** roupas com luz de cima, base escura, transição em pontilhado, costuras e dobras curtas; rosto em 256x128 com olhos grandes de anime, brilho, blush e barba em mancha.
- **Ruído aleatório removido** das fachadas, calçada e asfalto; fachadas ganharam faixa de sujeira pintada na base.
- Plano de conversa recuado para mostrar o corpo inteiro.

## Pontos de atenção

- Os números vêm da página inicial de produção. Há duas divergências no próprio site: Smart Checkout aparece como 2022 na home e 2024 no case; WarTable aparece como "3 sistemas de jogo" na home e "50+" no case.
- As páginas de case no herllon.com têm o bloqueio por senha do próprio site.
- As imagens dos cards vêm direto do herllon.com; ao publicar no mesmo domínio, trocar para caminho relativo.
- Os modelos 3D e texturas ficam em `./modelos/` e exigem servidor HTTP local (como `python -m http.server 8765`) por conta do carregamento via `fetch`/`TextureLoader`.
- Duas ferramentas editando o `index.html` ao mesmo tempo (Claude Code e Antigravity) já misturaram versões: trechos antigos voltaram intercalados com os novos e quebraram a sintaxe. Recarregar o arquivo antes de cada edição e, se possível, dividir por trecho (ex.: uma cuida dos becos, a outra das casas).
