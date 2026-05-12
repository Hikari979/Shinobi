// Shinobi no Sekai — Foundry VTT v11 System
import { ShinobiActor } from "./documents/actor.mjs";
import { ShinobiItem } from "./documents/item.mjs";
import { ShinobiActorSheet } from "./sheets/actor-sheet.mjs";
import { ShinobiItemSheet } from "./sheets/item-sheet.mjs";
import { D8Roll } from "./dice/d8-roll.mjs";
import { SHINOBI } from "./helpers/config.mjs";
import { preloadHandlebarsTemplates } from "./helpers/templates.mjs";

Hooks.once("init", async function () {
  console.log("Shinobi no Sekai | Inicializando sistema...");

  game.shinobi = {
    ShinobiActor,
    ShinobiItem,
  };

  CONFIG.shinobi = SHINOBI;
  CONFIG.Actor.documentClass = ShinobiActor;
  CONFIG.Item.documentClass = ShinobiItem;

  // Register custom D8Roll
  CONFIG.Dice.D8Roll = D8Roll;
  CONFIG.Dice.rolls.push(D8Roll);

  // Combat initiative
  CONFIG.Combat.initiative = {
    formula: "2d8 + @attributes.init.total",
    decimals: 2,
  };

  // Register sheets
  Actors.unregisterSheet("core", ActorSheet);
  Actors.registerSheet("shinobi-no-sekai", ShinobiActorSheet, {
    makeDefault: true,
  });
  Items.unregisterSheet("core", ItemSheet);
  Items.registerSheet("shinobi-no-sekai", ShinobiItemSheet, {
    makeDefault: true,
  });

  // Handlebars helpers
  Handlebars.registerHelper("times", function (n, block) {
    let accum = "";
    for (let i = 0; i < n; ++i) accum += block.fn(i);
    return accum;
  });

  Handlebars.registerHelper("eq", function (a, b) {
    return a === b;
  });

  Handlebars.registerHelper("neq", function (a, b) {
    return a !== b;
  });

  Handlebars.registerHelper("gte", function (a, b) {
    return a >= b;
  });

  Handlebars.registerHelper("lte", function (a, b) {
    return a <= b;
  });

  Handlebars.registerHelper("add", function (a, b) {
    return Number(a) + Number(b);
  });

  Handlebars.registerHelper("sub", function (a, b) {
    return Number(a) - Number(b);
  });

  Handlebars.registerHelper("half", function (a) {
    return Math.floor(Number(a) / 2);
  });

  Handlebars.registerHelper("abs", function (a) {
    return Math.abs(Number(a));
  });

  Handlebars.registerHelper("mul", function (a, b) {
    return Number(a) * Number(b);
  });

  Handlebars.registerHelper("concat", function () {
    let result = "";
    for (let i = 0; i < arguments.length - 1; i++) result += arguments[i];
    return result;
  });

  Handlebars.registerHelper("lookup_ability_label", function (key) {
    return SHINOBI.abilities[key] || key;
  });

  Handlebars.registerHelper("lookup_skill_label", function (key) {
    return SHINOBI.skillLabels[key] || key;
  });

  Handlebars.registerHelper("lookup_social_label", function (key) {
    return SHINOBI.socialLabels[key] || key;
  });

  Handlebars.registerHelper("json", function (context) {
    return JSON.stringify(context);
  });

  Handlebars.registerHelper("gt", function (a, b) {
    return Number(a) > Number(b);
  });

  Handlebars.registerHelper("lt", function (a, b) {
    return Number(a) < Number(b);
  });

  Handlebars.registerHelper("or", function () {
    for (let i = 0; i < arguments.length - 1; i++) {
      if (arguments[i]) return true;
    }
    return false;
  });

  Handlebars.registerHelper("and", function () {
    for (let i = 0; i < arguments.length - 1; i++) {
      if (!arguments[i]) return false;
    }
    return true;
  });

  await preloadHandlebarsTemplates();
});

Hooks.once("ready", async function () {
  console.log("Shinobi no Sekai | Sistema pronto!");
});
