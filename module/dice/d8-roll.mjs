/**
 * Custom D8Roll class for Shinobi no Sekai.
 * Extends the base Roll to handle 2d8 mechanics with degree-of-damage.
 */
export class D8Roll extends Roll {
  constructor(formula, data, options = {}) {
    super(formula, data, options);
    this.configuredOptions = options;
  }

  /* Degree thresholds for 2d8 base dice */
  static DEGREE_THRESHOLDS = {
    fail: { min: 2, max: 3, label: "Falha", css: "fail" },
    grade1: { min: 4, max: 8, label: "Grau 1", css: "grade1" },
    grade2: { min: 9, max: 11, label: "Grau 2", css: "grade2" },
    grade3: { min: 12, max: 14, label: "Grau 3", css: "grade3" },
    grade4: { min: 15, max: 16, label: "Grau 4", css: "grade4" },
  };

  /**
   * Evaluate the degree of success/damage based on the 2d8 dice total (without modifiers).
   */
  getDegree() {
    if (!this._evaluated) return null;
    // Get the raw 2d8 total
    const d8Terms = this.terms.filter(
      (t) => t instanceof Die && t.faces === 8
    );
    let diceTotal = 0;
    for (const die of d8Terms) {
      diceTotal += die.total;
    }
    for (const [key, grade] of Object.entries(D8Roll.DEGREE_THRESHOLDS)) {
      if (diceTotal >= grade.min && diceTotal <= grade.max) {
        return { ...grade, key, diceTotal };
      }
    }
    return {
      key: "grade4",
      label: "Grau 4",
      css: "grade4",
      diceTotal,
    };
  }

  /** @override */
  async toMessage(messageData = {}, options = {}) {
    const degree = this.getDegree();
    const hasDegree = this.configuredOptions?.hasDegree ?? false;
    const hasCritical = this.configuredOptions?.hasCritical ?? false;
    const baseDamage = this.configuredOptions?.baseDamage ?? 0;

    let degreeHTML = "";
    if (hasDegree && degree) {
      const damageMultipliers = { grade1: 1, grade2: 2, grade3: 3, grade4: 4 };
      const mult = damageMultipliers[degree.key] || 0;
      const totalDamage = degree.key === "fail" ? 0 : baseDamage * mult;

      degreeHTML = `
        <div class="shinobi-degree shinobi-degree-${degree.css}">
          <span class="degree-label">${degree.label}</span>
          <span class="degree-dice">(Dados: ${degree.diceTotal})</span>
          ${
            baseDamage > 0
              ? `<span class="degree-damage">Dano: ${totalDamage} (${baseDamage}×${mult})</span>`
              : ""
          }
        </div>`;
    }

    if (hasCritical && degree && degree.diceTotal >= 15) {
      degreeHTML += `<div class="shinobi-critical">🔥 CRÍTICO!</div>`;
    }

    if (degreeHTML) {
      messageData.content = (messageData.content || "") + degreeHTML;
    }

    return super.toMessage(messageData, options);
  }
}

/**
 * Perform a 2d8 roll with optional modifiers, degree tracking, and dialog.
 */
export async function d8Roll({
  parts = [],
  data = {},
  event,
  title,
  flavor,
  chatMessage = true,
  messageData = {},
  rollMode,
  hasDegree = false,
  hasCritical = false,
  baseDamage = 0,
  shiftFastForward = false,
} = {}) {
  let formula = ["2d8"];
  parts = parts.filter((x) => x !== null && x !== 0 && x !== undefined);
  if (parts.length) formula = formula.concat(parts).join(" + ");
  else formula = formula[0];

  const defaultRollMode =
    rollMode || game.settings.get("core", "rollMode");

  const roll = new CONFIG.Dice.D8Roll(formula, data, {
    flavor: flavor || title,
    defaultRollMode,
    rollMode,
    hasDegree,
    hasCritical,
    baseDamage,
  });

  // Optional dialog on shift-click
  if (shiftFastForward) {
    const dialogContent = `
      <form>
        <div class="form-group">
          <label>Modificador Extra</label>
          <input type="number" name="bonus" value="0" />
        </div>
        <div class="form-group">
          <label>Modo de Rolagem</label>
          <select name="rollMode">
            <option value="publicroll" ${
              defaultRollMode === "publicroll" ? "selected" : ""
            }>Público</option>
            <option value="gmroll" ${
              defaultRollMode === "gmroll" ? "selected" : ""
            }>Privado (GM)</option>
            <option value="blindroll" ${
              defaultRollMode === "blindroll" ? "selected" : ""
            }>Oculto</option>
            <option value="selfroll" ${
              defaultRollMode === "selfroll" ? "selected" : ""
            }>Apenas Eu</option>
          </select>
        </div>
      </form>
    `;

    const dialogResult = await new Promise((resolve) => {
      new Dialog({
        title: title || "Configurar Rolagem",
        content: dialogContent,
        buttons: {
          roll: {
            label: "Rolar",
            callback: (html) => {
              const bonus = parseInt(html.find('[name="bonus"]').val()) || 0;
              const mode = html.find('[name="rollMode"]').val();
              resolve({ bonus, mode });
            },
          },
          cancel: {
            label: "Cancelar",
            callback: () => resolve(null),
          },
        },
        default: "roll",
        close: () => resolve(null),
      }).render(true);
    });

    if (!dialogResult) return null;

    if (dialogResult.bonus !== 0) {
      roll._formula += ` + ${dialogResult.bonus}`;
    }
    roll.options.rollMode = dialogResult.mode;
  } else {
    roll.options.rollMode ??= defaultRollMode;
  }

  await roll.evaluate({
    allowInteractive:
      (roll.options.rollMode ?? defaultRollMode) !==
      CONST.DICE_ROLL_MODES.BLIND,
  });

  if (roll && chatMessage) await roll.toMessage(messageData);
  return roll;
}
