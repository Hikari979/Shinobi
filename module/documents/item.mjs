/**
 * Item class for Shinobi no Sekai.
 * @extends {Item}
 */
export class ShinobiItem extends Item {
  /** @override */
  prepareData() {
    super.prepareData();
  }

  /**
   * Roll this item (weapon attack, technique use, etc.)
   */
  async roll() {
    const item = this;
    const actor = this.actor;
    if (!actor) return;

    const chatData = {
      speaker: ChatMessage.getSpeaker({ actor }),
      rollMode: game.settings.get("core", "rollMode"),
    };

    // Weapon roll
    if (item.type === "arma") {
      return this._rollWeapon(chatData);
    }

    // Technique roll
    if (item.type === "tecnica") {
      return this._rollTechnique(chatData);
    }

    // Default: show item card
    const content = `
      <div class="shinobi-item-card">
        <header><h3><img src="${item.img}" width="24" height="24" /> ${item.name}</h3></header>
        <div class="card-content">${item.system.descricao || ""}</div>
      </div>`;
    chatData.content = content;
    return ChatMessage.create(chatData);
  }

  async _rollWeapon(chatData) {
    const { d8Roll } = await import("../dice/dice-helpers.mjs");
    const sys = this.system;
    const actor = this.actor;
    const combatKey = sys.habilidadeCombate || "CC";
    const combatAbility = actor.system.abilities.combate[combatKey];
    const attackTotal = (combatAbility?.total || 0) + (Number(sys.bonusAtaque) || 0);
    const baseDamage = Number(sys.dano) || 0;

    // Determine damage attribute bonus
    let dmgAttrBonus = 0;
    if (combatKey === "CC") {
      dmgAttrBonus = actor.system.abilities.for?.half || 0;
    } else if (combatKey === "CD") {
      dmgAttrBonus = actor.system.abilities.des?.half || 0;
    }
    const totalBaseDamage = Math.max(baseDamage + dmgAttrBonus, 0);

    const flavor = `⚔️ Ataque com <strong>${this.name}</strong> (${CONFIG.shinobi.combatAbilities[combatKey] || combatKey})`;

    return d8Roll({
      parts: [attackTotal],
      title: `Ataque: ${this.name}`,
      flavor,
      messageData: { speaker: chatData.speaker },
      hasDegree: true,
      hasCritical: true,
      baseDamage: totalBaseDamage,
      shiftFastForward: false,
    });
  }

  async _rollTechnique(chatData) {
    const sys = this.system;
    const content = `
      <div class="shinobi-item-card shinobi-tecnica-card">
        <header><h3><img src="${this.img}" width="24" height="24" /> ${this.name}</h3></header>
        <div class="card-content">
          <div class="card-detail"><strong>Elemento:</strong> ${sys.elemento || "—"}</div>
          <div class="card-detail"><strong>Ranking:</strong> ${sys.ranking || "—"}</div>
          <div class="card-detail"><strong>Custo de Chakra:</strong> ${sys.custoChakra || "—"}</div>
          <div class="card-detail"><strong>Dano:</strong> ${sys.dano || "—"}</div>
          <div class="card-detail"><strong>Alcance:</strong> ${sys.alcance || "—"}</div>
          <div class="card-detail"><strong>Ação:</strong> ${sys.acao || "—"}</div>
          <div class="card-detail"><strong>Dificuldade:</strong> ${sys.dificuldade || "—"}</div>
          ${sys.descricao ? `<div class="card-desc">${sys.descricao}</div>` : ""}
        </div>
      </div>`;
    chatData.content = content;
    return ChatMessage.create(chatData);
  }
}
