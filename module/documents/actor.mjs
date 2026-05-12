/**
 * Actor class for Shinobi no Sekai.
 * Handles all derived data calculations: abilities, skills, combat, HP, chakra, etc.
 * @extends {Actor}
 */
export class ShinobiActor extends Actor {
  /** @override */
  prepareData() {
    super.prepareData();
  }

  /** @override */
  prepareBaseData() {
    const system = this.system;
    // Ensure numeric defaults
    for (const [key, ab] of Object.entries(system.abilities || {})) {
      if (key === "combate") continue;
      ab.value = Number(ab.value) || 0;
      ab.bonus = Number(ab.bonus) || 0;
    }
  }

  /** @override */
  prepareDerivedData() {
    if (this.type === "ninja") this._prepareNinjaDerived();
    if (this.type === "npc") this._prepareNPCDerived();
  }

  _prepareNinjaDerived() {
    const system = this.system;
    const abilities = system.abilities;
    const attributes = system.attributes;
    const details = system.details;

    // Compute ability totals (value + bonus)
    for (const [key, ab] of Object.entries(abilities)) {
      if (key === "combate") continue;
      ab.total = Number(ab.value) + Number(ab.bonus);
      ab.half = Math.floor(ab.total / 2);
    }

    // Size modifiers
    this._applySizeModifiers(system);

    // ── General Skills ──
    for (const [key, skill] of Object.entries(system.skills.geral)) {
      const ab = abilities[skill.ability];
      if (!ab) continue;
      skill.value = Number(skill.value) || 0;
      skill.bonus = Number(skill.bonus) || 0;
      // Voo uses full ability, others use half
      const abilityMod = key === "voo" ? ab.total : ab.half;
      skill.abilityMod = abilityMod;
      skill.total = abilityMod + skill.value + skill.bonus;
      // If trained and no points, show "X"
      skill.blocked = skill.treinada && skill.value === 0;
    }

    // ── Social Skills ──
    for (const [key, skill] of Object.entries(system.skills.social)) {
      const mainAb = abilities[skill.ability];
      skill.value = Number(skill.value) || 0;
      skill.bonus = Number(skill.bonus) || 0;
      // Custom secondary ability/skill
      let customMod = 0;
      if (skill.custom === "arte") {
        customMod = Math.floor((system.skills.geral.arte?.total || 0) / 2);
      } else if (abilities[skill.custom]) {
        customMod = abilities[skill.custom].half;
      }
      skill.customMod = customMod;
      skill.total = (mainAb?.total || 0) + skill.value + skill.bonus + customMod;
    }

    // ── Combat Abilities ──
    for (const [key, c] of Object.entries(abilities.combate)) {
      c.value = Number(c.value) || 0;
      c.base = Number(c.base) || 3;
      c.bonus = Number(c.bonus) || 0;
      const ab = abilities[c.ability];
      const abilityTotal = ab ? ab.total : 0;
      c.total = c.base + c.value + c.bonus + abilityTotal;
    }

    // ── Initiative ──
    const initSkill = system.skills.geral[attributes.init.skill];
    const initSkillTotal = initSkill ? initSkill.total : 0;
    const initAbility = abilities[attributes.init.ability];
    const initAbTotal = initAbility ? initAbility.total : 0;
    attributes.init.total =
      initAbTotal +
      (Number(attributes.init.value) || 0) +
      (Number(attributes.init.bonus) || 0);
    // Add prontidão if configured
    if (initSkill) {
      attributes.init.total = initSkillTotal + (Number(attributes.init.bonus) || 0);
    }

    // ── Dodge Reaction (Reação de Esquiva) ──
    const esq = abilities.combate.ESQ;
    attributes.reacaoEsquiva.total =
      (esq ? esq.total : 0) +
      (Number(attributes.reacaoEsquiva.value) || 0) +
      (Number(attributes.reacaoEsquiva.bonus) || 0) +
      (Number(attributes.reacaoEsquiva.variavel) || 9);

    // ── Movement ──
    const moveAb = abilities[attributes.movement.ability];
    const moveMod = moveAb ? moveAb.total / (attributes.movement.divisor || 2) : 0;
    attributes.movement.andar = Math.round(
      (Number(attributes.movement.base) || 10) +
      moveMod +
      (Number(attributes.movement.bonus) || 0)
    );

    // ── Vitalidade (HP) ──
    // 10 + 3*Vigor + 5*NC + bonus
    const vigTotal = abilities.vig ? abilities.vig.total : 0;
    const nc = Number(details.nivelCampanha) || 4;
    attributes.vitalidade.max =
      10 +
      3 * vigTotal +
      5 * nc +
      (Number(attributes.vitalidade.bonus) || 0);

    // ── Chakra ──
    // 10 + 3*Espírito + bonus
    const espTotal = abilities.esp ? abilities.esp.total : 0;
    attributes.chakra.max =
      10 +
      3 * espTotal +
      (Number(attributes.chakra.bonus) || 0);

    // ── Limite de Poder ──
    system.limitePoder = Math.floor(nc / 2);
  }

  _prepareNPCDerived() {
    const system = this.system;
    for (const [key, ab] of Object.entries(system.abilities)) {
      if (key === "combate") continue;
      ab.total = Number(ab.value) + Number(ab.bonus);
      ab.half = Math.floor(ab.total / 2);
    }
    for (const [key, c] of Object.entries(system.abilities.combate)) {
      c.total = Number(c.value) + Number(c.bonus);
    }
    const init = system.attributes.init;
    init.total = Number(init.value) + Number(init.bonus);
  }

  _applySizeModifiers(system) {
    const size = system.details.tamanho;
    const mods = {
      minusculo: { furt: 5, intim: -2, move: -12, vig: -7, for: -7 },
      diminuto: { furt: 3, intim: -2, move: -9, vig: -5, for: -5 },
      miudo: { furt: 2, intim: -1, move: -6, vig: -3, for: -3 },
      pequeno: { furt: 1, intim: -1, move: -3, vig: -1, for: -1 },
      medio: { furt: 0, intim: 0, move: 0, vig: 0, for: 0 },
      grande: { furt: -1, intim: 1, move: 3, vig: 1, for: 1 },
      enorme: { furt: -2, intim: 1, move: 6, vig: 3, for: 3 },
      imenso: { furt: -3, intim: 2, move: 9, vig: 5, for: 5 },
      colossal: { furt: -5, intim: 2, move: 12, vig: 7, for: 7 },
      incrivel: { furt: -7, intim: 3, move: 15, vig: 9, for: 9 },
    };
    const m = mods[size];
    if (!m) return;
    if (m.vig) system.abilities.vig.total += m.vig;
    if (m.for) system.abilities.for.total += m.for;
    // Store size mods for reference (applied later to skills)
    system._sizeMods = m;
  }

  /** @override */
  getRollData() {
    const data = { ...super.getRollData() };
    if (this.type === "ninja" || this.type === "npc") {
      data.rollIniciativa =
        "2d8 + " + (data.attributes?.init?.total || 0);
    }
    return data;
  }
}
