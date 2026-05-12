import { d8Roll } from "../dice/d8-roll.mjs";

/**
 * Shinobi no Sekai — Actor Sheet
 * @extends {ActorSheet}
 */
export class ShinobiActorSheet extends ActorSheet {
  /** @override */
  static get defaultOptions() {
    return foundry.utils.mergeObject(super.defaultOptions, {
      classes: ["shinobi-no-sekai", "sheet", "actor"],
      width: 820,
      height: 900,
      tabs: [
        {
          navSelector: ".sheet-tabs",
          contentSelector: ".sheet-body",
          initial: "principal",
        },
      ],
    });
  }

  /** @override */
  get template() {
    return `systems/shinobi-no-sekai/templates/actor/actor-sheet.hbs`;
  }

  /** @override */
  getData() {
    const context = super.getData();
    const actorData = context.data;
    context.system = actorData.system;
    context.flags = actorData.flags;
    context.config = CONFIG.shinobi;

    if (actorData.type === "ninja") {
      this._prepareItems(context);
    }

    context.rollData = context.actor.getRollData();
    return context;
  }

  _prepareItems(context) {
    const armas = [];
    const armaduras = [];
    const gerais = [];
    const aptidoes = [];
    const poderes = [];
    const tecnicas = [];

    for (const i of context.items) {
      i.img = i.img || Item.DEFAULT_ICON;
      switch (i.type) {
        case "arma": armas.push(i); break;
        case "armadura": armaduras.push(i); break;
        case "geral": gerais.push(i); break;
        case "aptidao": aptidoes.push(i); break;
        case "poder": poderes.push(i); break;
        case "tecnica": tecnicas.push(i); break;
      }
    }

    context.armas = armas;
    context.armaduras = armaduras;
    context.gerais = gerais;
    context.aptidoes = aptidoes;
    context.poderes = poderes;
    context.tecnicas = tecnicas;
  }

  /** @override */
  activateListeners(html) {
    super.activateListeners(html);

    // View/edit items
    html.on("click", ".item-edit", (ev) => {
      const li = $(ev.currentTarget).parents(".item");
      const item = this.actor.items.get(li.data("itemId"));
      item?.sheet.render(true);
    });

    if (!this.isEditable) return;

    // Create items
    html.on("click", ".item-create", this._onItemCreate.bind(this));

    // Delete items
    html.on("click", ".item-delete", (ev) => {
      const li = $(ev.currentTarget).parents(".item");
      const item = this.actor.items.get(li.data("itemId"));
      item?.delete();
      li.slideUp(200, () => this.render(false));
    });

    // Rollable: abilities, skills, combat
    html.on("click", ".rollable", this._onRoll.bind(this));

    // Roll weapon from inventory
    html.on("click", ".item-roll", (ev) => {
      const li = $(ev.currentTarget).parents(".item");
      const item = this.actor.items.get(li.data("itemId"));
      item?.roll();
    });

    // Inline input changes on items
    html.on("change", ".item-inline-edit", (ev) => {
      const li = $(ev.currentTarget).parents(".item");
      const item = this.actor.items.get(li.data("itemId"));
      const field = ev.currentTarget.dataset.field;
      const value = ev.currentTarget.type === "checkbox"
        ? ev.currentTarget.checked
        : ev.currentTarget.value;
      item?.update({ [field]: value });
    });

    // Adjustment buttons (+/-)
    html.on("click", ".adj-btn", this._onAdjust.bind(this));

    // Drag for items
    if (this.actor.isOwner) {
      let handler = (ev) => this._onDragStart(ev);
      html.find("li.item").each((i, li) => {
        if (li.classList.contains("inventory-header")) return;
        li.setAttribute("draggable", true);
        li.addEventListener("dragstart", handler, false);
      });
    }

    // Missão add/remove
    html.on("click", ".add-missao", this._onAddMissao.bind(this));
    html.on("click", ".delete-missao", this._onDeleteMissao.bind(this));

    // Damage calculator
    html.on("click", ".calc-damage-roll", this._onCalcDamageRoll.bind(this));
  }

  async _onAdjust(event) {
    const btn = event.currentTarget;
    const action = btn.dataset.action;
    const input = btn.parentElement.querySelector("input");
    if (!input) return;
    let val = Number(input.value) || 0;
    val += action === "increase" ? 1 : -1;
    const min = input.min !== "" ? Number(input.min) : -Infinity;
    const max = input.max !== "" ? Number(input.max) : Infinity;
    input.value = Math.clamped(val, min, max);
    input.dispatchEvent(new Event("change"));
  }

  async _onItemCreate(event) {
    event.preventDefault();
    const header = event.currentTarget;
    const type = header.dataset.type;
    const name = `Novo(a) ${type}`;
    const itemData = { name, type, system: {} };
    return await Item.create(itemData, { parent: this.actor });
  }

  async _onRoll(event) {
    event.preventDefault();
    event.stopPropagation();
    const el = event.currentTarget;
    const ds = el.dataset;
    const system = this.actor.system;

    // Ability roll
    if (ds.rollType === "ability" && ds.key) {
      const ab = system.abilities[ds.key];
      const label = CONFIG.shinobi.abilities[ds.key] || ds.key;
      return d8Roll({
        parts: [ab.total],
        title: `Teste de ${label}`,
        flavor: `🎯 Teste de <strong>${label}</strong>`,
        messageData: { speaker: ChatMessage.getSpeaker({ actor: this.actor }) },
        shiftFastForward: event.shiftKey,
        hasDegree: false,
        hasCritical: false,
      });
    }

    // Skill roll
    if (ds.rollType === "skill" && ds.key) {
      const skill = system.skills.geral[ds.key] || system.skills.social[ds.key];
      if (!skill || skill.blocked) {
        ui.notifications.warn("Perícia treinada sem pontos alocados!");
        return;
      }
      const label = CONFIG.shinobi.skillLabels[ds.key] || CONFIG.shinobi.socialLabels[ds.key] || ds.key;
      return d8Roll({
        parts: [skill.total],
        title: `Teste de ${label}`,
        flavor: `📋 Teste de <strong>${label}</strong>`,
        messageData: { speaker: ChatMessage.getSpeaker({ actor: this.actor }) },
        shiftFastForward: event.shiftKey,
        hasDegree: false,
        hasCritical: false,
      });
    }

    // Combat ability roll
    if (ds.rollType === "combat" && ds.key) {
      const c = system.abilities.combate[ds.key];
      const label = CONFIG.shinobi.combatAbilities[ds.key] || ds.key;
      const isDamageRoll = ds.key === "CC" || ds.key === "CD";
      return d8Roll({
        parts: [c.total],
        title: `Teste de ${label}`,
        flavor: `⚔️ Teste de <strong>${label}</strong>`,
        messageData: { speaker: ChatMessage.getSpeaker({ actor: this.actor }) },
        shiftFastForward: event.shiftKey,
        hasDegree: isDamageRoll,
        hasCritical: isDamageRoll,
        baseDamage: 0,
      });
    }

    // Initiative
    if (ds.rollType === "initiative") {
      return d8Roll({
        parts: [system.attributes.init.total],
        title: "Iniciativa",
        flavor: "🏃 <strong>Iniciativa</strong>",
        messageData: { speaker: ChatMessage.getSpeaker({ actor: this.actor }) },
        shiftFastForward: event.shiftKey,
      });
    }

    // Generic formula
    if (ds.roll) {
      let roll = new Roll(ds.roll, this.actor.getRollData());
      await roll.toMessage({
        speaker: ChatMessage.getSpeaker({ actor: this.actor }),
        flavor: ds.label || "",
      });
      return roll;
    }
  }

  async _onCalcDamageRoll(event) {
    event.preventDefault();
    const el = event.currentTarget;
    const baseDamage = Number(el.dataset.baseDamage) || 0;
    const label = el.dataset.label || "Dano";

    return d8Roll({
      parts: [],
      title: `Rolagem de Dano: ${label}`,
      flavor: `💥 <strong>${label}</strong> — Dano Base: ${baseDamage}`,
      messageData: { speaker: ChatMessage.getSpeaker({ actor: this.actor }) },
      hasDegree: true,
      hasCritical: true,
      baseDamage,
    });
  }

  async _onAddMissao(event) {
    event.preventDefault();
    const missoes = foundry.utils.deepClone(this.actor.system.missoes || []);
    missoes.push({
      titulo: "Nova Missão",
      rank: "-",
      exp: 0,
      observacoes: "",
      recompensas: "",
      ryos: 0,
    });
    return this.actor.update({ "system.missoes": missoes });
  }

  async _onDeleteMissao(event) {
    event.preventDefault();
    const idx = Number(event.currentTarget.dataset.index);
    const missoes = foundry.utils.deepClone(this.actor.system.missoes || []);
    missoes.splice(idx, 1);
    return this.actor.update({ "system.missoes": missoes });
  }
}
