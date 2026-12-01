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

## 4 Orelhões Cariocas estratégicos e temáticos pelo bairro (01/12/2026)

- **Distribuição nos 4 quadrantes (`ORELHOES_CFG` e `ORELHOES` em `index.html`):** além do orelhão original na calçada sul, foram adicionados mais 3 orelhões espaçados entre si (`> 27 m` entre quaisquer dois, sem cruzar linha de visão durante o diálogo) e livres de toldos, postes, NPCs e rotas de pedestres/bichos (validado no Playwright: `0` sobreposições `Box3`, `0` colisões com pedestres e folga mínima `>= 1,60 m`):
  - **Sul (`[11.35, 7.62]`, `rot = 0`):** Azul Telebrás + faixa amarela (`TEL 042`), ao lado do `CAFÉ 2000` e da `RECORDS`, com panfletos `CHAVEIRO 24H`, `FRETE MUDANCA` e `JOIA GUIOZA!`.
  - **Calçadão / Norte (`[-7.35, -22.75]`, `rot = π/2`):** Laranja Telesp retrô + faixa creme (`TEL 019`), na praça de pedra portuguesa logo após o pilar azul do portal, com panfletos `AULA DE VIOLAO`, `DESENTUP 24 HORAS` e `BANCA ESQUINA`.
  - **Oeste / Sudoeste (`[-25.35, 15.8]`, `rot = π/2`):** Amarelo-Ouro Telemar + faixa azul-marinho (`TEL 088`), na calçada externa oeste perto da loja de wargame (`HOBBY`) e da floricultura, com panfletos `DISK GAS`, `CONSERTO DE BIKE` e `WAR TABLE!`.
  - **Leste / Rua do Túnel (`[29.55, -5.66]`, `rot = 0`):** Vermelho Clássico Carioca + faixa amarela (`TEL 104`), na entrada da rua do túnel ao lado da floricultura rumo ao `JOIA COMIDA`, com panfletos `CARRETO BAIRRO`, `CHAVEIRO 24 HORAS` e `JOIA GUIOZA!`.
- **Consistência + variedade:** todos compartilham texturas-base (`ORELHAO_SHARED`) com os adesivos do **LinkedIn (`in`)** nas duas paredes internas e abrem o retrato 3D do Herllon (`● NA LINHA`) com saudação contextual ao ponto do bairro, botão `Abrir LinkedIn ↗` e `Copiar e-mail`, sem somar em `Histórias 0/6`.
- **Minimapa e câmera generalizados (`desenharMapa`, `quadroCamOrelhao`, `abrirDialogo` e `posicionarCamera`):** os 4 pontos aparecem no minimapa em azul-LinkedIn com anel dourado, e a câmera 3/4 se orienta pela rotação de cada orelhão desviando automaticamente de postes e acomodando o jogador no lado oposto da lente para nunca tampar o aparelho.

## Controle de qualidade geral de assets PS1 + skill dedicada + Orelhão Carioca esférico (30/11/2026)

- **Skill permanente de QA (`.agents/skills/esquina-ps1-asset-qa/SKILL.md`):** codifica o padrão de qualidade visual da Esquina PS1 (proibição de monolitos de 1 caixa, texturas 3 tons `NearestFilter`, ancoragem física, preservação de `rnd()`, checagem de colisão e validação obrigatória por close-up no Playwright).
- **Orelhão Carioca esférico (`criarOrelhao` em `index.html`):** remodelada a concha para uma esfera suavemente ovoide inclinada com abertura circular/oval contínua e friso fechado (`CatmullRomCurve3(..., true)`), eliminando as pontas no topo e na base, mantendo todas as propagandas internas curvadas (`in` LinkedIn, `CHAVEIRO 24H`, `FRETE`, `JOIA GUIOZA!`, `ESQUINA TEL`) e o aparelho telefônico encaixado por dentro.
- **Varredura completa e reconstrução de todos os assets abaixo do padrão em `index.html`:**
  - **Caixas de som PA do DJ (`criarCaixaSom`):** gabinete texturizado, 8 cantoneiras metálicas, alças laterais, baffle recuado, woofer 15" 3D côncavo com parafusos e calota central bombeando na batida da rádio, corneta tweeter com difusores, dutos bass-reflex, barra VU LED pulsante, pés emborrachados e cabo de áudio (mais upgrade das caixas internas do Karaokê).
  - **Cavalete da loja de hobby (`WarTable`):** cavalete A-frame de madeira com dobradiças no topo, travas laterais de ferro, ponteira nos pés, canaleta com giz branco/rosa e lousa pixel-art nítida (`HOJE! WAR TABLE · 19H JOGUE`).
  - **Caixa Eletrônico `BANCO 24H`:** cabine blindada com testeira vermelha iluminada, viseira de privacidade, tela acesa com menu `SAQUE / SALDO / PIX`, mesa inclinada com teclado PIN 3D, LED leitor verde piscando, saída de notas e comprovante.
  - **Padrão de Energia da Casa nº 42 + caixa de correio:** mureta com pingadeira, eletroduto galvanizado com curva bengala e isolador, caixa metálica com dobradiças, cadeado amarelo, visor kWh, alerta `220V`, disjuntor inferior e caixa de correio vermelha com telhadinho e carta saindo.
  - **Catracas do Metrô:** aço escovado com seta LED verde, fenda de bilhete, leitor por aproximação no topo, faixa luminosa e abas acrílicas ciano translúcidas.
  - **Todos os 27 postes elétricos:** textura de concreto PS1 com faixa reflexiva amarela/escura, colarinho na base, cruzeta com 3 isoladores cerâmicos e mãos-francesas em V, transformador preso por abraçadeiras ao fuste com buchas e luminária pública acesa com braço curvo voltado para a via.
  - **Telão dos cases e neons (`RADIO` e `PIX 24H`):** moldura metálica chanfrada, 3 refletores de outdoor acesos e passarela de manutenção no telão; `RADIO` reposicionado livre da placa da `RECORDS` com mãos-francesas metálicas e borda luminosa.
  - **Fachadas, beco e skyline:** condensadoras de ar-condicionado split com grade circular, aletas e suportes em L; varais de sacada com fio, pregadores e roupas texturizadas; câmera de segurança com viseira e lente no beco de entregas; vasos das casas com `TX.terracota` e `TX.folhagem`; moitas do morro texturizadas; e trem do viaduto com portas duplas, ar-condicionado no teto, pantógrafo 3D e sanfonas entre vagões.

## Orelhão brasileiro interativo (CTA + retrato 3D), cases sem senha e remoção do case de cartões (30/11/2026)

- **Orelhão Chu II (`criarOrelhao` em `index.html`):** posicionado na calçada interna sul (`pos = [11.35, 7.62]`) encostado à parede lateral sul da `RECORDS`, ao lado do `CAFÉ 2000`, totalmente fora da rota de pedestres e bichos (folga mínima validada de `0,87 m`, `0` colisões) e sem alterar a semente da cidade (`rnd()`). Modelado na estética PS1 com concha ovoide azul Telebrás + faixa amarela e emblema telefônico, forro acústico creme, borda espessa com friso escuro, pedestal tubular curvo com sapata parafusada, aparelho de cartão indutivo com visor LCD verde (`LIGUE!`), teclado 3×4, cartão telefônico espetado, prateleira metálica, monofone 3D animado com cabo espiralado e ondas de toque, além de **propagandas de rua curvadas por dentro da concha** (`CHAVEIRO 24H`, `FRETE & MUDANÇA` com tirinhas picotadas, `JOIA GUIOZA!`, placa `ESQUINA TEL`) com destaque para o **logo oficial do LinkedIn (`in`)** dos dois lados internos.
- **Diálogo de ligação com retrato 3D vivo (`montarPortraitHerllon` em `assets/js/herllon-head-3d.js`):** interagir com o orelhão (`Ligar [E]` ou clique, marcado no minimapa e sem somar em `Histórias 0/6`) abre o diálogo com Herllon exibindo **somente sua cabeça 3D opção 6** enquadrada num retrato estilo RPG/codec (`● NA LINHA`), com aceno ao falar, piscadas naturais e acompanhamento de cursor, trazendo o CTA *"Vamos fazer algo incrível juntos? Comece dizendo oi."* com botão **`Abrir LinkedIn ↗`**, **`Copiar e-mail`** (`herllon.alves@gmail.com`) e **`Desligar`**.
- **Remoção total da senha dos cases:** excluído `assets/js/auth.js`, removido o modal de senha em `cases.html` (mantendo o salvamento de aba/rolagem ao voltar) e retiradas as referências `auth.js` e `body.locked` dos 5 cases (`smart-checkout.html`, `pix-compliance.html`, `bradesco-sinistro.html`, `crypto-checkout-zonasul.html` e `wartable.html`). Todos os cases agora abrem direto.
- **Remoção completa do case de emissão/fornecedor de cartões:** excluído `card-issuing.html`, removido o card oculto e traduções `ci-*` de `cases.html`, removido o slide do telão e o NPC correspondente de `index.html`, com contador e camadas da rádio ajustados para `Histórias 0/6` (6 camadas até `completa`).

## Auditoria e alinhamento de postes e lampiões fora dos toldos (30/11/2026)

- **Rua do túnel (`index.html`, `postes`):** movidas as duas fileiras de postes de `z = ±5,7` (que atravessavam o toldo da `FLORES` e a marquise de telha do `JOIA COMIDA`) para a borda do meio-fio em `z = ±3,8` (`[28.5, -3.8], [35, -3.8], [41.5, -3.8]` e `[29.8, 3.8], [38.5, 3.8]`), no mesmo recuo de calçada das demais ruas e sem bloquear a entrada do `JOIA COMIDA`.
- **Calçadão (`index.html`, `lampiao`):** deslocados os 4 lampiões laterais de `x = -7,2 / 2,2` (onde os do fundo atravessavam os toldos da `BARBEARIA` e da `PADARIA`) para `x = -6,4 / 1,4`, livres dos toldos, dos bancos e da rota de pedestres.
- **Auditoria 3D completa:** validados todos os 31 postes e lampiões da cidade (fustes, cruzetas, transformadores e lanternas) via `Box3` no Playwright — **`0` sobreposições** com toldos, marquises, letreiros, sacadas ou carros.

## Joia Comida (guioza tradicional chinês) no lugar do Ramen da rua do túnel (30/11/2026)

- **Fachada real fiel à referência (`montarJoiaComida` em `index.html`):** o antigo `RAMEN` da rua do túnel (`eN`, `x ≈ 34,14`) virou o **Joia Comida** sem alterar a semente da cidade (`rnd()`): pilares de pastilha caramelo/bege com base de granito escuro e pichações urbanas cariocas, mureta de pastilha verde-menta sob a vitrine direita, marquise estreita de telha colonial com borda de telhas arredondadas, faixa de reboco envelhecido com janelão horizontal de grade escura acima, balizadores baixos na entrada e porta dupla blindex com o clássico **cartaz A4 branco escrito `JOIA COMIDA` + `GUIOZA`** colado no vidro (registrado como vaga `loja-joia-comida`), além dos adesivos `VR` e `cielo` na vitrine.
- **Interior quente em amarelo-âmbar:** salão iluminado visível pelo vidro com o lustre de cristal na entrada, corrimão de madeira em X, banquinho, lambris de madeira, quadros na parede e mesa com **cestas de bambu a vapor com vapor animado, prato de guiozas dourados, shoyu e bule chinês**.

## Cabeça 3D opção 6 ampliada e introdução em chat bubble de game em `cases.html` (30/11/2026)

- **Cabelo opção 6 (`assets/js/herllon-head-3d.js`, `modelos/herllon_cabeca.png` e `modelos/herllon_cabeca_pisca.png`):** substituído o antigo topete por franja repicada inspirada na `apresentadora_jornal`, coroa facetada com pontinhas sutis em 3 tons (`#1A1527`/`#262038`/`#37304E`), nuca fechada continuamente atrás da orelha e o mullet discreto extraído da malha real de `prefeita.dae`.
- **Presença ampliada no hero:** cabeça 3D aumentada de `290px` para `410px` no desktop (`330px` em tablet e `220px` visível no mobile), câmera aproximada (`z = 3,78`), halo dourado suave integrado à onda do hero e reação sincronizada (`talkPulse()`) a cada troca de fala ou clique na cabeça.
- **Introdução como balão de diálogo de game (`cases.html`):** posicionamento atualizado para *"Product Builder que lidera com visão de design · 10+ anos em produtos"* (sem menções à Transfero na bio/diálogo), reunindo os 3 blocos no chat bubble (`01 / 03` Impacto, `02 / 03` Estratégia e `03 / 03` Como penso produto) com digitação rápida em `requestAnimationFrame`, botão `Continuar ▸`, atalho `Ler tudo` e tradução `PT` / `EN`. A antiga seção separada `#manifesto` foi removida para economizar rolagem e levar direto do hero aos cases (`#work`).

## Contêiner de lixo no beco da cozinha (30/11/2026)

- A lixeira de modelo externo (com a tampa solta apoiada na frente) virou um contêiner de rodinha de 240 L feito em código: verde em três tons com nervuras, estêncil "LIXO Nº 07", lambe-lambe de "DISK ENTULHO", tag de spray, adesivo rosa "ゴミ" (lixo) e adesivo de coração na lateral, rodas com eixo, alça, tampa aberta para trás encostada na parede e sacos pretos transbordando, com mais um no chão. `lixeira_aberta` e `lixeira_tampa` saíram do pré-carregamento; o quintal continua com a lixeira fechada.
- Os glifos japoneses da fonte (ようこそ, ニュース, ゴミ) agora carregam no início, junto com os latinos.

## Portal do calçadão e banca de jornal refeitos (30/11/2026)

- **Portal:** no jeito dos portais de rua comercial de Tóquio com acabamento brasileiro. Pilares de pastilha azul com faixa de neon (rosa e ciano), base de granito, anéis de metal e luminária globo no topo; viga com a onda preta e branca da pedra portuguesa; letreiro de marquise "CALÇADÃO" em pixel com contorno, sombra rosa e estrelas, cercado de lâmpadas que acendem em sequência; placa acesa "BEM-VINDO ようこそ" em cima da viga; lambe-lambe no pilar oeste e mapa do calçadão com "você está aqui" no pilar leste.
- **Banca de jornal:** chapa verde canelada, portas laterais abertas forradas de revista, três prateleiras inclinadas, revistas penduradas no varal com pregador colorido, toldo com franja recortada, letreiro "BANCA DA ESQUINA", letreiro vertical "ニュース", placas de figurinha e recarga, lâmpada fluorescente, balcão com jornal dobrado, expositor em "A" na calçada e banquinho vermelho. As 21 capas (gibi, futebol, pipa, palavra cruzada, música e outras) são pixel art próprias num atlas que também é vaga do kit (`banca-capas`).
- Os glifos japoneses da DotGothic16 só saem em pixel no canvas se o subconjunto já carregou: o bloco espera `document.fonts.load` com o texto japonês antes de desenhar.

## Gato frajola no quintal, pulo alto e câmera do carinho (30/11/2026)

- **Gato:** modelo próprio em código (`gato()`), sentado ao lado da cadeira de plástico, junto da varanda da casa. Pelagem frajola em tons de tinta da paleta, rosto em pixel art com três expressões (aberto, piscando, feliz), orelhas que tremem e rabo em 6 gomos. Olha para quem chega e pisca devagar; no carinho fecha os olhos, empurra a cabeça na mão, ronrona e levanta o rabo. O jogador agacha fundo (`PET_CLIP_BAIXO`), porque o afago do cachorro fica alto demais para ele.
- **Câmera do carinho (gato e cachorros):** `escolherCamCarinho()` testa 16 direções, 3 distâncias e 2 alturas contra tudo o que está perto (poste, planta, cadeira, mureta, não só prédio), exige que bicho, cabeça do jogador e mão caibam no quadro e prefere a vista de lado do mesmo lado de onde a câmera vinha.
- **Pulo:** pico de cerca de 2,3 m e 1,2 s no ar, com um instante quase parado no alto, como na referência; soltar Espaço cedo dá um pulinho de cerca de 1,1 m. Com os pés acima do teto, carros (andando ou estacionados) deixam de bloquear; dá para pousar e ficar em pé no teto, e se o carro sai de baixo o jogador cai. Bloqueios agora aceitam altura (`bloqueio(..., topo)`).
- **Repórter virou pedestre comum:** `tirarMicrofone()` some com o microfone da mão dela (triângulos sem saturação na mão e no antebraço direitos), numa cópia da geometria só dela.

## Arte de convidado: kit de pixel art (30/11/2026)

- **Vagas:** 29 texturas pintadas em código podem ser trocadas por PNG feito no Aseprite: fundos e grafite dos becos, muro de lambe-lambes, letreiro de cada loja, letreiro, placa, cartaz e mapa do portal do calçadão, capas de revista e letreiro da banca. `vaga(nome, desc, textura, larg, alt)` registra a textura; a lista fica em `__esquina.VAGAS`.
- **Como a arte entra:** PNG em `arte/<vaga>.png` e o nome listado em `arte/arte.json` (`"vagas"`). Sem nada listado, o jogo usa a pintura de código.
- **NPC do convidado:** folha de sprite (linha de cima "parado", de baixo "fala", quadros de 48 x 96 a 50 px por metro) mostrada como sprite que encara a câmera, no beco do grafite, com nome, falas e link para o portfólio dele em `arte/arte.json` (`"npc"`). O link abre em outra aba.
- **Prévia do artista:** soltar PNGs com o nome da vaga (ou `npc.png`) em cima do jogo troca a arte na hora, só naquele navegador; nome errado gera aviso.
- **Kit:** `kit-pixel-art/COMECE-AQUI.html` (instruções e catálogo com a foto de cada vaga no jogo), modelos `.aseprite` com a arte atual numa camada de referência que não sai na exportação, `paleta-esquina.gpl` e modelo do NPC com as etiquetas "parado" e "fala". Para mandar: `kit-pixel-art.zip` (fora do git). Para refazer depois de criar vagas: `python ferramentas/gerar_kit.py . ferramentas`.

## Dona Tereza rearticulada (30/11/2026)

- O modelo dela (`dona_ferro_velho`, também usado pela Dona Marlene) tinha 5 ossos: o do tronco, no peito, prendia a malha inteira, e qualquer inclinação balançava a senhora como pêndulo, com os pés varrendo até 50 cm. `completarRig5()` cria na carga cintura (tronco e quadril), cabeça, cotovelos, pulsos, joelhos e tornozelos, com faixa de transição na malha; em repouso a malha fica idêntica à original.
- Jeito novo `senhora`: tronco um pouco curvado, mãos juntas na frente do avental, troca de peso sem rebolado e pés chapados no chão (variação vertical de 4 a 9 mm). Fala `grata`: mesura com as mãos no peito, mão aberta apresentando e mão explicando.

## Varal detalhado no beco quintal (30/11/2026)

- **Estrutura e ferragens (`quintal` em `index.html`):** substituídos os fios 1px e retângulos chapados por corda 3D trançada em catenária (14 segmentos), chapinhas metálicas aparafusadas nas paredes (lado da casa abaixo do beiral) com argolas, pontas de nó sobrando, pregadores duplos de madeira e plástico colorido com mola metálica (mais pregadores vazios sobrando no fio) e cabides de arame/plástico.
- **Oito peças de roupa em pixel-art 3 tons com caimento 3D ondulado (`panoVaral`):** calça jeans índigo estonada com cós, passantes, botão e pesponto ocre; par de meias esportivas retrô em formato "L" com listras e calcanhar reforçado; camiseta verde retrô com estampa de sol/onda em cabide; toalha de banho turquesa atoalhada com barrado bordado e franjas vazadas em alpha; camiseta listrada coral; pano de prato brasileiro xadrez vichy com barradinho; bermuda cargo cáqui com cordão; e camisa de time retrô listrada azul e branca em cabide, todas acompanhando a inclinação local da corda e balançando ao vento com torção suave.

## Bicicleta retrô e cadeira monobloco refinadas no beco quintal (30/11/2026)

- **Bicicleta retrô de bairro (`quintal` em `index.html`):** substituídos os tubos crus por um modelo completo na estética PS1 com texturas pixel-art em 3 tons — pneus faixa creme, aros cromados, discos de raios com alpha e refletor laranja, cubos e catraca, para-lamas arqueados com hastes, garfo dianteiro e escoras traseiras duplas, coroa, cobre-corrente, pedivelas e pedais com refletor âmbar, selim anatômico de couro marrom com molinhas, guidão curvo de passeio com manoplas e campainha, farolzinho cromado sobre o para-lama, cestinha de vime trançado com jornal enrolado, bagageiro com refletor vermelho e pezinho apoiado no piso.
- **Cadeira de plástico monobloco brasileira:** substituídas as caixas soltas por textura moldada em 3 tons com sombra lilás-azulada (paleta Esquina), encosto vazado com 4 rasgos verticais de ventilação, assento ergonômico com aba frontal e furinho central de drenagem, apoios de braço contínuos descendo até as pernas dianteiras e 4 pernas perfiladas cônicas com sapatinhas antiderrapantes.

## Mecânica de pulo e corrida refinada no estilo PS1 (30/11/2026)

- **Corrida refinada quadro a quadro (`CORRIDA`):** inspirada diretamente na análise frame a frame de *Mega Man Legends* (PS1, 30 fps) — cadência ajustada para ~3,45 passos/s (`2,35 rad/m`), dobra pronunciada do joelho atrás (`~109°`, mostrando a sola do tênis a cada passada), puxada alta do joelho à frente, fase aérea visível acima da sombra (`alt` de `-0,092` na carga até `+0,052` no voo) e braços dobrados em 90° mais rentes ao tronco bombeando com energia.
- **Mecânica de pulo livre (`Espaço`):** pulo ágil e contido (`VEL_PULO = 6,0`, `GRAV_PULO = 22,0`, ~`0,7–0,8 m` de altura máxima em `~0,5 s`, com salto variável ao soltar `Espaço` cedo, *jump buffer* de `0,12 s`, *coyote time* de `0,08 s` e controle aéreo suave).
- **Animação completa de 4 fases no pulo (`PULO_SOBE`, `PULO_APICE`, `PULO_CAI`, `PULO_POUSO`):** subida com braços erguidos em "V" e pernas estendidas, ápice com joelhos encolhidos no ar, descida com braços abertos para equilíbrio e pernas em base larga, e pouso elástico curto com leve *squash* sem travar a corrida. A sombra do jogador permanece projetada no piso (`yChao`) reduzindo escala e opacidade com a altura, e a câmera acompanha o pulo com amortecimento vertical.

## Mercado com vitrine de produtos e barraca de feira (30/11/2026)

- **Vitrine e interior de mercado (`EST.MERCADO`, `MOVEIS.mercado`, `ITENS.produtos`):** o `MERCADO HORTIFRÚTI` ganhou vitrine de vidro com caixilhos e adesivos, substituindo as antigas estantes marrons por **gôndolas metálicas brancas de supermercado** com etiquetas de preço e produtos reconhecíveis (caixas de cereal/biscoito, caixinhas de leite, latas empilhadas, garrafas PET e pacotes de arroz/feijão), além de uma **geladeira expositora iluminada** de bebidas. `ITENS.produtos` também foi redesenhado para não parecer livros nas demais lojas.
- **Barraca de feira de hortifrúti:** os três caixotes de laranja, limão e tomate saíram do chão da calçada e foram montados sobre uma **barraca de feira** com bancada de madeira, saia listrada verde e creme, tampo inclinado na altura da cintura com batente e placas de preço (`3,99`, `2,49`, `5,90`), armação metálica com toldo listrado, faixa `FEIRA FRESCA`, balança de prato suspensa e cachos de banana pendurados.

## Nomes brasileiros e factíveis para todo o elenco de NPCs (30/11/2026)

- **Elenco 100% brasileiro em `index.html`:** removidos os nomes japoneses e apelidos fantasiosos de todos os NPCs (`HISTORIAS`, `CONVERSAS` e o vira-lata ciborgue): **Camila** (conveniência — Pix), **Seu Cláudio** e **Dona Tereza** (portão da casa 42 — Smart Checkout), **Rafael** (rádio do bairro), **Ricardo** (carro batido — Bradesco Seguros), **Dona Marlene** (caixa do mercado — Crypto Checkout), **Lucas** (jogador de wargame — WarTable), **Paçoca** (vira-lata ciborgue do bairro) e **Seu Antônio** (jornaleiro da banca).

## Case Smart Checkout no portão da Casa nº 42 (30/11/2026)

- **Relocação completa do cenário:** Seu Jorge (`smart-checkout`) e o padrão `ENERGIA` saíram da frente do `CAFÉ 2000` (que ficou com a entrada livre) e foram para a **casa térrea nº 42** (`outS`), com o padrão de luz fixado no muro à esquerda do portão e a folha de grade entreaberta para dentro da varanda.
- **Nova moradora idosa (`Dona Nair`) e maquininha Smart POS:** criada a textura pixel-art exclusiva `modelos/donanair_br.png` para `dona_ferro_velho.dae` (cabelo e coque prateados com fita coral, óculos dourados redondos, vestido azul-hortênsia florido e avental creme), posicionada no vão aberto do portão enquanto Seu Jorge (nova pose `cobranca`) segura uma maquininha Smart POS 3D com tela verde acesa e recibo branco na mão direita.
- **Diálogo a dois com câmera dedicada:** `HISTORIAS` agora suporta `parceiroCfg` e falas com locutor alternado (`quem` / `parceiro: true`). Dona Nair e Seu Jorge conversam sobre o alívio de conseguir regularizar a conta de luz direto no portão, mesmo sem costume com tecnologia, conectando ao resultado do Smart Checkout (R$ 650 mil → R$ 55 milhões/mês em 5 meses) com CTA direto para `smart-checkout.html`; ambos animam e olham de acordo com quem fala, clicar em qualquer um dos dois inicia a conversa e a câmera enquadra a cena completa sem sobreposição.

## Frota inteira nivelada no padrão `Cars.fbx` (30/11/2026)

- **Substituição completa dos 6 carros `.obj` antigos:** todos os veículos da cidade (tráfego em anel, fluxo do túnel e o carro batido do Sr. Takeda) agora usam a geometria de alto detalhe do `Cars.fbx` (rodas 3D nas caixas de roda, retrovisores, para-choques, faróis, placas e vidros translúcidos `Glass-IMG.png`). Os 6 `.obj` antigos e `textura_carros_a/b.png` saíram do pré-carregamento.
- **4 novas texturas pixel-art derivadas de `Cars-IMG.png`:** `Cars-IMG-vermelho.png` (`BRZ-88` vermelho rubi / `SPX-40` picape laranja), `Cars-IMG-branco.png` (`RIO-21` branco pérola / `ENT-99` cabine branca), `Cars-IMG-menta.png` (`SOL-77` turquesa retrô / `MAT-54` picape verde floresta) e `Cars-IMG-taxi.png` (`TAX-01` amarelo táxi com placa vermelha), preservando todas as madeiras, grades, costuras e lanternas originais.
- **3 kits 3D modulares (`anexarKitVeiculo`):** **Táxi** (luminoso 3D `TAXI` no teto e faixa quadriculada nas portas), **Compacto com bagageiro** (rack metálico de teto com caixa de madeira amarrada e mala ciano) e **Furgão Baú de Entregas** (`Volnutt_Bau`: chassi da `Volnutt_32` sem a grade de madeira recebendo baú metálico corrugado pixel-art com defletor frontal, faixas de entrega, portas traseiras duplas e trincos), totalizando **9 veículos distintos** ciclando pelo túnel.
- **Carro do Sr. Takeda (`carroParado`):** agora é um `Corsican_Swiss` vermelho rubi (`BRZ-88`) com pisca-alerta animado posicionado nas lanternas e faróis reais.

## Cabeça 3D interativa no hero de `cases.html` (30/11/2026)

- **Avatar 3D estilo Spline com a estética PS1 do projeto (`assets/js/herllon-head-3d.js`):** substitui a caricatura estática em `cases.html` por uma cabeça 3D construída diretamente a partir da malha real da cabeça (`Bone001`) de `modelos/produtor_de_tv.dae`, com luz assada por vértice e textura pixel-art exclusiva (`modelos/herllon_cabeca.png` e `modelos/herllon_cabeca_pisca.png`) trazendo barba curta, bigode, costeletas, sobrancelhas e cabelo preto.
- **Óculos, topete e orelhas em 3D low-poly:** armação redonda preta com lentes translúcidas, reflexo em pixel e hastes apoiadas sobre orelhas low-poly, além do topete penteado para o lado esculpido para espelhar a silhueta da caricatura original.
- **Rastreamento suave do ponteiro e vida própria:** acompanha o cursor pela tela inteira com suavização de `yaw`, `pitch` e leve inclinação lateral (`roll`), flutuação suave com sombra acompanhando, piscadas naturais periódicas, leve aproximação no hover e aceno/piscada ao clicar; pausa automaticamente via `IntersectionObserver` ao rolar para fora do hero e respeita `prefers-reduced-motion`.

## Páginas de cases idênticas à produção (`herllon.com`) (30/11/2026)

- **`cases.html` substituída pela página inicial de produção do `herllon.com`:** layout, tipografia (`Outfit` / `JetBrains Mono`), canvas orgânico no hero, avatar, manifesto, abas `Contratado` / `Autoral` com cards full-bleed e montagens 3D, carrossel de depoimentos, CTA e seletor `PT / EN` importados diretamente da produção, adicionando apenas o botão discreto `← Rua` na barra flutuante para voltar à rua 3D (`index.html`).
- **Os 5 cases completos de produção integrados localmente:** `smart-checkout.html`, `pix-compliance.html`, `bradesco-sinistro.html`, `crypto-checkout-zonasul.html` e `wartable.html`, junto com `assets/css/case.css` e `assets/js/` (`lang.js`, `case.js`, `case-suggester.js`, `analytics.js`, `herllon-head-3d.js`), carregando as imagens diretamente de `https://herllon.com/assets/images/`.
- **Navegação direta a partir da rua 3D:** cada NPC de história (`HISTORIAS` em `index.html`) abre diretamente a página do seu case (`${n.id}.html`) sem bloqueio de senha, enquanto as saídas (túnel, metrô, Rafael e botões de atalho) abrem `cases.html`.

## Tráfego no túnel com ciclagem de modelos e calçadas ampliadas (30/11/2026)

- **Carros entrando e saindo do túnel (`TRILHA_ENT` / `TRILHA_SAI`):** os veículos deixam o anel ao passar pelo cruzamento leste, seguem pela rua do túnel contornando suavemente a picape estacionada no meio-fio norte, escurecem na sombra do túnel (`#08060E`) e desaparecem com fade suave (`definirOpacidadeCarro`) antes da parede do fundo.
- **Ciclagem automática entre os 8 carros/picapes fechados (`CATALOGO_CARROS`):** ao reemergir do túnel pela faixa oposta, cada vaga troca para um modelo diferente (preferindo os que não estão ativos na cena), rodando entre os 6 `.obj` (`carro_branco`, `carro_vermelho`, `carrinho_branco`, `carrinho_vermelho`, `caminhonete_amarela`, `caminhonete_azul`) e os 2 carros `.fbx` (`Corsican_Swiss`, `Volnutt_32`). A moto (`Cat_16`) saiu do tráfego, teve o sidecar e as barras de ligação removidos na carga (`SIDECAR_CAT16` + apara do eixo traseiro) e ficou estacionada solo no canto da calçada larga junto à parede lateral do sobrado, levemente inclinada no pezinho e fora do caminho. Os veículos `.fbx` têm a luz por vértice assada na carga (`carregarVeiculos`) para manter o mesmo acabamento ao entrar dinamicamente em cena, e o espaçamento espacial entre carros evita colisões e engarrafamentos no cruzamento.
- **Calçadas ampliadas em 1 m (`LADOS`, `CALCADAS`, `AREAS`):** todos os estabelecimentos foram recuados 1 m para dentro dos quarteirões — calçadas internas e externas passam de 2 m para **3 m** e as da rua do túnel passam de 1,8 m para **2,8 m**, com reposicionamento de fachadas, objetos de rua, NPCs, bichos, rotas de pedestres, portal do calçadão, áreas caminháveis e minimapa.

## Máquinas de bebida e coleta seletiva brasileiras (30/11/2026)

- **Máquinas "GELADA"** em frente ao konbini (cenário da história do Pix), feitas em código (`maquinaBebidas`): formato de máquina de rua de Tóquio, com letreiro e vitrine acesos, três prateleiras de bebidas brasileiras (guaraná, mate, água de coco, caldo de cana, café gelado, caju, limonada) com preço e botão aceso, adesivo de Pix com QR, visor, moedeiro, cédula, boca de retirada e adesivo de lambe. Laterais pintadas: uma verde, amarela e azul, outra rosa e roxa, cada uma com lata gigante e gotas.
- **Coleta seletiva** (`coletaSeletiva`) no lugar da caixinha de reciclagem: quatro lixeiras nas cores da norma brasileira (azul papel, vermelho plástico, verde vidro, amarelo metal), com pictograma do material, símbolo de reciclagem, tampa e boca, numa armação com placa "COLETA SELETIVA" e neon.
- `maquina_de_venda.obj` saiu do pré-carregamento (o arquivo continua em `./modelos/`).

## Esqueleto com pulso e tornozelo, posturas com contrapposto (30/11/2026)

- **Pulso e tornozelo:** os modelos têm 11 ossos, com a mão presa no antebraço e a bota na canela. Na carga (`articular`), cada antebraço e canela ganha um osso filho (pulso a 60% da peça, tornozelo pela altura), com uma faixa de transição nos pesos para a malha não rasgar. As proporções não mudam; modelos sentados e o de 5 ossos ficam de fora. A lista de matrizes inversas é copiada por personagem (o clone do three.js compartilha essa lista com o modelo base, e sem a cópia o personagem seguinte do mesmo modelo perdia a deformação).
- **Juntas novas nas poses:** `mE`/`mD` (mão) e `pE`/`pD` (pé), com mola própria (mão solta, pé firme) e espelhamento.
- **Posturas no estilo da referência** (`PESO`, `CINTURA`, `BRACOS`, `GUARDA`, `COSTAS`): peso numa perna com o quadril saindo para o lado, a outra perna solta com o pé virado, tronco compensando, ombros desnivelados e cabeça inclinada. O jeito `normal` troca o peso de perna devagar; jeitos novos `bracos`, `guarda` e `sentado` (só cabeça e tronco, para quem está sentado).
- **Caminhada e corrida com tornozelo:** contato pelo calcanhar, saída pela ponta do pé, pé apontado no chute de trás e pouso plano. As alturas foram recalibradas pelo pé; a caminhada deixou de afundar o pé no chão.

## Lojas com profundidade (30/11/2026)

- **Térreo recuado 60 cm** em toda loja (`LOJA.montar`, chamado pelo `predio()`): os andares de cima usam a fachada de sempre e o térreo vira uma loja de verdade, com parede do fundo pintada (cartazes, relógio, rodapé), piso próprio, laterais fechadas, luz no teto e móveis 3D. O recuo fica atrás da linha da fachada: não cria colisão nova nem esbarra nos objetos das histórias.
- **Interior por tipo de loja (`MOVEIS`):** estantes de livros com balcão; degraus de baldes com flores; estante de pães e vitrine; freezer de potes e cardápio; balcão, prateleira de garrafas, noren e lanternas (ramen e sushi); fliperamas com tela e letreiro acesos (e máquina de garra no game center); tela de letra, caixas de som e microfone no karaokê; espelho, cadeiras e poste listrado girando na barbearia; gôndolas no konbini e no mercado; balcão com máquina de espresso no café; caixote e prateleira de discos; painel de ferramentas, bancada e pneus na oficina; vitrine de miniaturas no hobby.
- **Letreiro emoldurado em pixel:** nome em DotGothic16 a 16 px, com limiar no alfa e ampliado 2x (nítido), sombra, inicial em destaque e faixa de subtítulo (ex.: "SEBO E PAPELARIA", "CORTE E BARBA", "ABERTO 24 HORAS"), com moldura de madeira 3D. Estilo de cada loja em `EST`.
- **Toldo com franja recortada** nas mesmas listras, e **vidro** nas lojas fechadas: leve azul, reflexos na diagonal, caixilhos, puxador e adesivos de tamanho fixo (aberto, horário e oferta).
- **O sorteio da cidade não muda:** a fachada continua sendo gerada uma vez, na mesma posição da sequência; tudo o que é novo usa sorteio próprio por loja.

## Câmera do carinho sem tremer (30/11/2026)

- O enquadramento do carinho (lado esquerdo, lado direito ou atrás e mais alto) é escolhido uma vez por carinho; antes o lado era recalculado a cada quadro e, perto de parede, trocava sem parar.
- A colisão da câmera virou braço com mola (`distCam`): encolhe na hora ao bater e volta devagar quando libera, sem vaivém na quina.

## Corrida com molejo e controle relativo à câmera (30/11/2026)

- **Controle:** WASD/setas apontam para onde correr em relação à câmera (o corpo não gira mais como tanque). O corpo vira em cerca de 0,2 s, arranca em 0,1 s e freia firme; meia-volta freia, gira e arranca. A câmera tem rumo próprio (`camYaw`) e vem para trás aos poucos quando se corre de lado; na saída, ao dar meia-volta, ela gira em volta (`camYawAlvo`). Toque ou clique no chão continua funcionando.
- **Corrida nova (`CORRIDA`)**, com tempo medido quadro a quadro numa gravação de referência (corrida de aventura de PS1 a 30 fps): 3,8 passos/s, fase de voo, calcanhar chutando alto atrás, joelho puxando à frente, tronco inclinado com a pelve compensando, braços dobrados e abertos bombeando, corpo afundando rápido na aterrissagem com leve achatamento. Mistura com a caminhada pela velocidade (`wCorr`); as molas das pernas e da altura ficam mais firmes na corrida para o ciclo rápido não ser engolido. Velocidade 4,6 m/s (`VEL_CORRIDA`).
- **Pé no chão:** a altura de cada pose-chave foi calibrada medindo o ponto mais baixo da malha deformada pelos ossos: contato, carga e impulso encostam no chão; no voo a sola fica uns 7,5 cm acima.

## Acabamento dos objetos (30/11/2026)

- **Biblioteca `TX`** de texturas de pixel (madeira, plástico moldado, metal pintado, folhagem, concreto, terra, casca, terracota, espada-de-são-jorge, fruta, spray e flor), com sorteio próprio: nenhum objeto de rua fica liso.
- **Árvore e moitas do calçadão em sprite pintado** que sempre encara a câmera (`pintarCopa`): copa em camadas com a sombra da camada de cima, faixa iluminada, meio-tom, borda escura e contorno serrilhado. Tronco 3D com casca; flores também em sprite.
- **Mercado:** balcão com frente de ripas pintadas, cartaz de oferta, adesivo com QR, tampo de madeira e pote de balas; caixotes de feira de ripas com laranja, limão e tomate texturizados e plaquinha de preço.
- **Cozinha:** botijão com faixa de aviso, solda, colarinho vazado, válvula e regulador; banquinho com furos, borda e travessa; balde com nervuras, alça, água e pano de chão; rodo de verdade encostado na parede.
- **Também:** escada e carrinho de carga em metal pintado, latas de spray com rótulo, cadeira de plástico moldado, vasos de terracota e plantas com folhagem.
- **Letreiro do grafite:** letras desenhadas em pixel (7 x 10, ampliadas 3 x 4), com as aberturas do E, do S e do A garantidas.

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
- **Bichos e objetos de rua:** **Cão Caçador** (`cachorro.dae` + `cao_cacador.png`) como NPC especial patrulhando a calçada do quarteirão (com trote nas 4 patas, marcador ciano e diálogo próprio, sem alterar o contador `0/7`), interação **pet the dog** (no cafuné do Cão Caçador e com `Carinho E` nos outros cachorros da rua: o jogador se agacha, afaga a cabeça do cão, o cão reage ao carinho e ao final sobem **corações 3D** facetados girando), dois **vira-latas caramelo** (`cachorro.dae` + `cachorro.png` repintada com pelagem caramelo dourada, dorso tostado, focinho esfumaçado, peitinho e patinhas creme e olhos expressivos) no konbini e na loja de hobby, sapos (`sapo.dae`) nos becos, gaivotas (`gaivota.dae`) bicando no chão e batendo asas no voo e no bando em V, gavião (`gaviao.dae`) planando no alto, máquinas de venda (`maquina_de_venda.obj`) no konbini e lixeiras abertas/fechadas (`lixeira*.obj`) + caixas de papelão (`caixa_de_papelao.obj`) nos becos.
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
- As páginas de case locais abrem diretamente sem bloqueio por senha.
- As imagens dos cards vêm direto do herllon.com; ao publicar no mesmo domínio, trocar para caminho relativo.
- Os modelos 3D e texturas ficam em `./modelos/` e exigem servidor HTTP local (como `python -m http.server 8765`) por conta do carregamento via `fetch`/`TextureLoader`.
- Duas ferramentas editando o `index.html` ao mesmo tempo (Claude Code e Antigravity) já misturaram versões: trechos antigos voltaram intercalados com os novos e quebraram a sintaxe. Recarregar o arquivo antes de cada edição e, se possível, dividir por trecho (ex.: uma cuida dos becos, a outra das casas).
