# Ferrovale — mapa arquitetural para agentes de IA

RPG de ação isométrico em pixel art: Three.js r128 (`three@0.128.0`) + TypeScript + Vite.
Toda a arte, a música e os efeitos são **procedurais** (canvas e Web Audio); não há assets binários.

```bash
npm install
npm run dev               # servidor local (handle de depuração ativo)
npm run build             # typecheck + build de produção em dist/
npm run typecheck         # tsc --noEmit (strict)
npm run check:boundaries  # regras de dependência entre camadas
```

Parâmetros de URL: `?seed=123` fixa o mundo · `?debug` expõe `window.__ferrovale` (ver `src/debug.ts`).

---

## 1. Camadas e regra de dependência

```
contracts (0)  ←  core, data (1)  ←  simulation (2)  ←  presentation, ui (3)
```

Um módulo só importa de camadas **iguais ou inferiores**. `core` e `data` só importam `contracts`.
`presentation` e `ui` (mesma camada) podem se importar. `main.ts`, `main.boot.ts` e `debug.ts` são a
raiz de composição e podem importar tudo.

| Pasta | Papel | Pode conter |
|---|---|---|
| `src/contracts/` | Tipos, interfaces e o mapa de eventos (`EventMap`). | **Só tipos.** Zero runtime. |
| `src/core/` | Infraestrutura agnóstica do jogo: `EventBus`, `GameLoop`, `GameStore`, `InputManager`, `SaveManager`, `Random`. | Nada que conheça itens, monstros ou DOM do jogo. |
| `src/data/` | Catálogos declarativos (itens, inimigos, biomas, NPCs, lojas, mercenários...). | **Só dados** (literais tipados). Nenhuma função. |
| `src/simulation/` | Regras do jogo: mundo procedural, colisão, movimento, combate, inventário, IA, persistência. | Lógica. Efeitos visuais/sonoros **via eventos**. |
| `src/presentation/` | Three.js, canvas, câmera, luz, sprites, partículas, áudio. | Leitura do estado da simulação; ouvintes de eventos. |
| `src/ui/` | HUD e painéis DOM; lê o `GameStore` e chama comandos da simulação. | Marcação, desenho de painéis, mapeamento de teclas. |

`npm run check:boundaries` falha se surgir uma importação nova que viole a regra. As violações
herdadas do código monolítico estão listadas em `scripts/boundary-baseline.json` (ver §8). Ao
remover uma, rode `node scripts/check-boundaries.mjs --update-baseline`. **Nunca acrescente
entradas ao baseline para contornar a regra.**

## 2. Árvore de arquivos

```
index.html                    só o container raiz: <div id="app"><canvas id="game-canvas">
src/main.ts                   composição: monta a UI, liga ouvintes, roda o boot, inicia o GameLoop
src/main.boot.ts              SEQUÊNCIA DE BOOT (ordem exata do jogo original — ver §4)
src/debug.ts                  handle de depuração (só com ?debug ou em dev)

contracts/  entities.types · items.types · world.types · events.types

core/       EventBus · GameLoop · GameStore · InputManager · SaveManager · Random

data/items/     weapons · armor · consumables · materials · relics · forge · rarity · item-sources · index
data/enemies/   forest-mobs (criaturas) · bosses · spawn-tables · index
data/world/     biomes · npcs · shops · mercenaries · housing · dungeons · lighting

simulation/world/      ChunkGenerator (ruído/biomas/água, puro) · SpatialGrid (colisão O(1)) · WorldClock
                       Dungeon (entrar/sair, baús, chefes) · Housing (casas, viagem, descanso) · WorldEvents
simulation/physics/    MovementSystem (clicar-para-andar, bloqueios) · PlayerLocomotion (WASD/joystick: normalização,
                       projeção iso -45°, inércia exponencial, direção) · Pathfinding (A*, linha de visão, steering)
                       · MoveMath (matemática 2D pura: YAW, fdir, normalizeInto, screenToWorldInto, dampFactor)
simulation/combat/     CombatSystem (golpes, projéteis, dano, morte, XP) · DamageCalculator (fórmulas puras)
simulation/inventory/  ItemCatalog · InventorySystem (bolsa, barra, uso) · CraftingSystem · LootSystem
simulation/ai/         BehaviorRunner (IA e spawn de monstros, worldUpd) · Bestiary · NpcBehavior · AllySystem
simulation/persistence/SaveGame (provider do save: snapshot/restore)

presentation/          SceneManager (renderer, câmera iso, luz, render) · ChunkRenderer (gera e descarrega chunks)
                       EntityRenderer (sprites de jogador/NPC/monstros + sombras)
presentation/feedback/ HitFeedbackSystem (hitstop, tremor, arco do golpe, ouvintes de fx) · ParticlePool
presentation/audio/    SynthAudioEngine (efeitos e trilhas sintetizados, pitch ±10%)
presentation/art/      PixelCanvas · ItemIcons · CharacterSprites · MonsterSprites · Sprites · Textures
                       TerrainTiles · TerrainPainter · Vegetation
presentation/world/    Village · Buildings · Props3D · Caves · DungeonBuilder · InteriorBuilder

ui/                    layout (monta a marcação) · InputBindings (teclas, clique, joystick) · dom · ui.css
ui/hud/                HudController (barras, status, toasts, banners, prompt [E]) · Minimap
ui/inventory/          BackpackGrid · EquipmentPanel · ItemTooltip
ui/panels/             ShopPanel · DialogBox · CharacterPanel · PausePanel · MapPanel
```

## 3. Quadro (frame) — ordem de atualização

`core/GameLoop` chama `frame(dt, rdt)` (em `main.ts`) e depois `render()`:

- `rdt` = tempo real, limitado a 0,05 s. `dt` = tempo de simulação: **0** com painel aberto
  (`store.openPanel`) ou durante hitstop. HUD usa `rdt`; o mundo usa `dt`.
- `gameLoop.simTimeMs` = tempo de simulação acumulado (animações que congelam na pausa).

Ordem: buffer de entrada → `updatePlayerMovement` → `updChunks` → `worldUpd` (simulação) →
fumaça, luz, efeitos, partículas, monstros, tinta do jogador → HUD, textos flutuantes →
sprite do jogador, seta-guia, câmera, NPCs, prompt [E], animações da vila → render.

## 4. Boot e determinismo (LEIA antes de mexer em `main.boot.ts`)

O mundo é gerado a partir de uma seed com um PRNG global (`core/Random.rnd`, estado em
`store.rngSeed`). A arte procedural e a vila **consomem a mesma sequência** durante o boot. Por isso:

- `main.boot.ts` reproduz a ordem exata do script original. **Mudar a ordem de fases que chamam
  `rnd()`/`ri()` muda o mundo de todos os saves existentes** (a seed salva passaria a gerar outro mapa).
- Código novo que precisa de aleatoriedade sem afetar o mundo deve usar `drng(seed)` ou
  `withIsolatedSeed(fn)` (`core/Random.ts`).
- Chunks usam `cseed(a, b)` (semente própria por chunk) e restauram a seed global.
- Funções sem RNG (ex.: `ItemCatalog.buildCatalog`, ícones) podem mudar de posição.

## 5. Estado: GameStore

`core/GameStore.ts` exporta `store` (interface `GameState`, documentada campo a campo): o estado que
mais de um módulo lê/escreve (posição, vida, ouro, nível, relógio, painel aberto...). Estado privado
de um sistema fica no próprio módulo (ex.: `own`, `EQ`, `MON`, `NP`). Ao criar um campo: adicione à
interface com comentário e valor inicial. Os comentários citam o nome legado (`legado: px`) para
facilitar buscas no histórico.

## 6. Eventos (EventBus)

`core/EventBus.ts` — pub/sub tipado e **síncrono** (o efeito acontece antes de `emit` retornar).
Todos os eventos estão em `contracts/events.types.ts` (`EventMap`). Principais:

| Evento | Quem emite | Quem ouve |
|---|---|---|
| `fx:burst`, `fx:floatText`, `fx:hitstop`, `fx:shake`, `combat:playerSwing` | simulação | `HitFeedbackSystem` (respeita *prefers-reduced-motion*) |
| `audio:sfx` | simulação | `HitFeedbackSystem` → `SynthAudioEngine` |
| `ui:toast`, `ui:banner`, `ui:refresh`, `ui:shopSay`, `ui:fade`, `ui:panelRefresh`, `ui:openShop`, `ui:talk` | simulação | `HudController.installHudListeners` |
| `player:appearanceChanged`, `world:housesChanged` | simulação/persistência | `HitFeedbackSystem` |
| `world:playerTeleported` | simulação | `ChunkRenderer` (recarrega chunks) |

Para um efeito novo: declare o payload no `EventMap`, emita na simulação, ouça na apresentação/UI.

## 7. Dados: como expandir

Os catálogos são TypeScript tipado (`ItemDef`, `EnemyDef`, `VillagerDef`...); o compilador aponta erros.

- **Item novo**: acrescente ao arquivo da categoria em `data/items/` com `icon: { rows, pal }`
  (pixel art em texto; paleta base: `k` contorno, `w` branco, `g` cinza, `y` ouro, `b` madeira,
  `r` vermelho) ou `icon: { tintOf, color, alpha }`. Equipamento precisa de entrada em
  `WEAPON_STATS`/`DEFENSE_STATS`, prós/contras e do espaço em `EQUIP_SLOTS`. Para vender, inclua o id
  numa loja (`data/world/shops.data.ts`). Efeito de uso: tabela `USE` em `simulation/inventory/InventorySystem.ts`.
  A ordem dos arrays define a ordem da bolsa e sorteios de lojas geradas: acrescente no fim.
- **Inimigo novo**: próximo `id` livre (ids são persistidos no bestiário — nunca renumere), visual por
  `pal` (humanoide) ou `sheet` (folha de 2 quadros em `presentation/art/MonsterSprites.ts`, ou tingida
  de outra). Coloque-o em `data/enemies/spawn-tables.data.ts` para aparecer no mundo.
- **Bioma**: paletas, flora (`BIOME_FLORA`), partículas e água em `data/world/biomes.data.ts`; a
  decisão de qual bioma ocupa cada ponto é `biome()` em `simulation/world/ChunkGenerator.ts`.
- **Aldeão**: `VILLAGERS` em `data/world/npcs.data.ts` (falas, presente, reações por item, casa,
  área de trabalho, papel). Mais aldeões fixos que casas exigem uma casa nova em `Village.ts`.

## 8. Estado da migração (dívida técnica conhecida)

O jogo nasceu como um único script minificado de ~300 KB. A divisão nesta estrutura foi feita por um
codemod baseado em AST que **preserva o comportamento e a ordem de inicialização**; os módulos foram
depois refinados à mão.

- Arquivos com `// @ts-nocheck` na primeira linha são código migrado ainda sem tipagem. Ao trabalhar
  num deles, prefira tipar o que tocar e remover o `@ts-nocheck` quando o `tsc` aceitar. Já estritos:
  `contracts/`, `core/`, `data/`, `ChunkGenerator`, `SpatialGrid`, `WorldClock`, `DamageCalculator`,
  `MoveMath`, `PlayerLocomotion`,
  `ui/layout`, `ui/dom`, `main.ts`.
- Nomes curtos herdados ainda aparecem dentro dos módulos migrados (glossário: `q` = definição do
  inimigo, `m` = instância de inimigo, `m.m`/`m.s` = sprite/sombra, `own` = posses, `EQ` = equipado,
  `EV` = evolução, `up` = forja, `HB` = barra rápida, `MT` = bestiário, `NP` = NPCs, `MER` = mercenários,
  `DG`/`store.dungeon` = masmorra ativa, `inD` = dentro de masmorra, `spr()`/`sh()` = cria sprite/sombra).
- `scripts/boundary-baseline.json` lista onde a simulação ainda cria/remove objetos Three.js
  diretamente (fábricas de entidades: monstros, projéteis, baús, mercenários, construção de
  masmorras/interiores) e lê alguns sprites/painéis. Próximo passo natural: a simulação cria só o
  estado (`EnemyState`), emite `entity:spawned`/`entity:despawned`, e o `EntityRenderer` mantém os
  meshes num `Map` por entidade.
- Ideias de performance ainda não aplicadas: `InstancedMesh` para vegetação repetida por chunk e
  culling explícito de chunks fora do frustum (hoje o Three faz culling por objeto).

## 9. Verificação

- `npm run build` (inclui `tsc`) e `npm run check:boundaries` devem passar.
- Teste manual/automático: abra `?seed=4242&debug` e use `window.__ferrovale`
  (`teleport`, `spawn`, `attack`, `give`, `use`, `enterDungeon`, `exitDungeon`, `openShop`, `save`).
  Com a mesma seed, a vila e o mundo devem ficar idênticos entre versões (compare capturas de tela).
- Saves: `core/SaveManager` grava `ferrovale_save_v1` com `sv` (versão do esquema, hoje 2). Mudou
  o formato? Incremente `SAVE_SCHEMA_VERSION` e acrescente uma migração em `MIGRATIONS`.
