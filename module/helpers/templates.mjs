export const preloadHandlebarsTemplates = async function () {
  return loadTemplates([
    "systems/shinobi-no-sekai/templates/actor/parts/tab-principal.hbs",
    "systems/shinobi-no-sekai/templates/actor/parts/tab-combate.hbs",
    "systems/shinobi-no-sekai/templates/actor/parts/tab-pericias.hbs",
    "systems/shinobi-no-sekai/templates/actor/parts/tab-poderes.hbs",
    "systems/shinobi-no-sekai/templates/actor/parts/tab-inventario.hbs",
    "systems/shinobi-no-sekai/templates/actor/parts/tab-missoes.hbs",
    "systems/shinobi-no-sekai/templates/actor/parts/tab-databook.hbs",
    "systems/shinobi-no-sekai/templates/chat/roll-result.hbs",
  ]);
};
