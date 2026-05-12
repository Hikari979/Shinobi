/**
 * Item Sheet for Shinobi no Sekai.
 * @extends {ItemSheet}
 */
export class ShinobiItemSheet extends ItemSheet {
  static get defaultOptions() {
    return foundry.utils.mergeObject(super.defaultOptions, {
      classes: ["shinobi-no-sekai", "sheet", "item"],
      width: 520,
      height: 480,
      tabs: [
        {
          navSelector: ".sheet-tabs",
          contentSelector: ".sheet-body",
          initial: "descricao",
        },
      ],
    });
  }

  get template() {
    return `systems/shinobi-no-sekai/templates/item/item-${this.item.type}-sheet.hbs`;
  }

  getData() {
    const context = super.getData();
    context.system = context.data.system;
    context.config = CONFIG.shinobi;
    return context;
  }

  activateListeners(html) {
    super.activateListeners(html);
    if (!this.isEditable) return;
  }
}
