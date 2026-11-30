-- gera os .aseprite do kit: uma linha por vaga em "lista" (nome|largura|altura|referencia.png|saida.aseprite)
-- e o modelo do NPC (guia.png, 48 x 96, quadros com etiquetas "parado" e "fala")
local lista, paleta, guia, npc = app.params["lista"], app.params["paleta"], app.params["guia"], app.params["npc"]

local function referencia(spr, arquivo, nome, opacidade)
  app.command.NewLayer{ name = nome, reference = true }
  local camada = app.layer
  spr:newCel(camada, 1, Image{ fromFile = arquivo }, Point(0, 0))
  camada.opacity = opacidade
  camada.stackIndex = 1 -- fica embaixo da camada de desenho
  return camada
end

for linha in io.lines(lista) do
  local nome, w, h, ref, saida = linha:match("^([^|]+)|(%d+)|(%d+)|([^|]*)|(.+)$")
  if nome then
    local spr = Sprite(tonumber(w), tonumber(h), ColorMode.RGB)
    spr:loadPalette(paleta)
    local arte = spr.layers[1]
    arte.name = "sua arte"
    referencia(spr, ref, "referencia: arte atual do jogo (nao sai no PNG)", 140)
    app.layer = arte
    spr:saveAs(saida)
    spr:close()
    print("ok " .. nome)
  end
end

-- NPC: 48 x 96, 4 quadros parado (250 ms) e 2 de fala (125 ms)
local spr = Sprite(48, 96, ColorMode.RGB)
spr:loadPalette(paleta)
local corpo = spr.layers[1]
corpo.name = "personagem"
for i = 2, 6 do spr:newEmptyFrame() end
for i = 1, 6 do spr.frames[i].duration = (i <= 4) and 0.25 or 0.125 end
app.command.NewLayer{ name = "guia: chao, 1,70 m e centro (nao sai no PNG)", reference = true }
local camadaGuia = app.layer
local img = Image{ fromFile = guia }
for i = 1, 6 do spr:newCel(camadaGuia, i, img, Point(0, 0)) end
camadaGuia.opacity = 150
camadaGuia.stackIndex = 1
local t1 = spr:newTag(1, 4); t1.name = "parado"
local t2 = spr:newTag(5, 6); t2.name = "fala"
app.layer = corpo
spr:saveAs(npc)
spr:close()
print("ok npc")
