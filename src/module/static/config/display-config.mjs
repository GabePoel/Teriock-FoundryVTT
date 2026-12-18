import { preLocalizeObject } from "../../helpers/localization.mjs";
import { icons } from "../display/_module.mjs";
import tradecraftConfig from "./tradecraft-config.mjs";

const { manifest } = icons;
const { tradecrafts } = tradecraftConfig;

export default {
  // no sort
  fieldsets: {
    time: { label: "TERIOCK.SHEETS.Common.FIELDSETS.time" },
    interaction: { label: "TERIOCK.SHEETS.Common.FIELDSETS.interaction" },
    delivery: { label: "TERIOCK.SHEETS.Common.FIELDSETS.delivery" },
    attack: { label: "TERIOCK.SHEETS.Common.FIELDSETS.attack", sort: true },
    damage: { label: "TERIOCK.SHEETS.Common.FIELDSETS.damage" },
    range: { label: "TERIOCK.SHEETS.Common.FIELDSETS.range" },
    defense: { label: "TERIOCK.SHEETS.Common.FIELDSETS.defense", sort: true },
    targeting: { label: "TERIOCK.SHEETS.Common.FIELDSETS.targeting", sort: true },
    expansion: { label: "TERIOCK.SHEETS.Common.FIELDSETS.expansion" },
    granting: { label: "TERIOCK.SHEETS.Common.FIELDSETS.granting", sort: true },
    primary: { label: "TERIOCK.SHEETS.Common.FIELDSETS.primary" },
    tweaks: { label: "TERIOCK.SHEETS.Common.FIELDSETS.tweaks", sort: true },
    quantity: { label: "TERIOCK.SHEETS.Common.FIELDSETS.quantity" },
    ammunition: { label: "TERIOCK.SHEETS.Common.FIELDSETS.ammunition" },
    carrying: { label: "TERIOCK.SHEETS.Common.FIELDSETS.carrying", sort: true },
    storage: { label: "TERIOCK.SHEETS.Common.FIELDSETS.storage" },
    value: { label: "TERIOCK.SHEETS.Common.FIELDSETS.value" },
    attunement: { label: "TERIOCK.SHEETS.Common.FIELDSETS.attunement", sort: true },
    statDice: { label: "TERIOCK.SHEETS.Common.FIELDSETS.statDice" },
    restrictions: { label: "TERIOCK.SHEETS.Common.FIELDSETS.restrictions" },
    lifespan: { label: "TERIOCK.SHEETS.Common.FIELDSETS.lifespan" },
    size: { label: "TERIOCK.SHEETS.Common.FIELDSETS.size" },
    upgrades: { label: "TERIOCK.SHEETS.Common.FIELDSETS.upgrades" },
    suppression: { label: "TERIOCK.SHEETS.Common.FIELDSETS.suppression", sort: true },
    affiliation: { label: "TERIOCK.SHEETS.Common.FIELDSETS.affiliation" },
    classification: { label: "TERIOCK.SHEETS.Common.FIELDSETS.classification" },
    taxonomy: { label: "TERIOCK.SHEETS.Common.FIELDSETS.taxonomy" },
    metaphysics: { label: "TERIOCK.SHEETS.Common.FIELDSETS.metaphysics", sort: true },
    levels: { label: "TERIOCK.SHEETS.Common.FIELDSETS.levels", sort: true },
    appearance: { label: "TERIOCK.SHEETS.Common.FIELDSETS.appearance", sort: true },
    transfer: { label: "TERIOCK.SHEETS.Common.FIELDSETS.transfer" },
    execution: { label: "TERIOCK.SHEETS.Common.FIELDSETS.execution", sort: true },
    hack: { label: "TERIOCK.SHEETS.Common.FIELDSETS.hack", sort: true },
    equipment: { label: "TERIOCK.SHEETS.Common.FIELDSETS.equipment" },
    status: { label: "TERIOCK.SHEETS.Common.FIELDSETS.status", sort: true },
  },
  // no sort
  groups: {
    general: { icon: manifest.ui.configure, label: "TERIOCK.SHEETS.Common.GROUPS.general" },
    execution: { icon: manifest.ability.execution, label: "TERIOCK.SHEETS.Common.GROUPS.execution" },
    costs: { icon: manifest.ability.cost, label: "TERIOCK.SHEETS.Common.GROUPS.costs" },
    combat: { icon: manifest.interaction.attack, label: "TERIOCK.SHEETS.Common.GROUPS.combat" },
    load: { icon: manifest.armament.load, label: "TERIOCK.SHEETS.Common.GROUPS.load" },
    consumption: { icon: manifest.ui.quantity, label: "TERIOCK.SHEETS.Common.GROUPS.consumption" },
    stats: { icon: manifest.ui.dice, label: "TERIOCK.SHEETS.Common.GROUPS.stats" },
    biology: { icon: manifest.species.lifespan, label: "TERIOCK.SHEETS.Common.GROUPS.biology" },
    effect: { icon: manifest.document.effect, label: "TERIOCK.SHEETS.Common.GROUPS.effect" },
    tags: { icon: manifest.ui.tags, label: "TERIOCK.SHEETS.Common.GROUPS.tags" },
    morph: { icon: manifest.effect.morph, label: "TERIOCK.SHEETS.Common.GROUPS.morph" },
  },
  // no sort
  sizes: {
    tiny: "TERIOCK.SHEETS.Common.CARD.Sizes.tiny",
    small: "TERIOCK.SHEETS.Common.CARD.Sizes.small",
    medium: "TERIOCK.SHEETS.Common.CARD.Sizes.medium",
    large: "TERIOCK.SHEETS.Common.CARD.Sizes.large",
  },
  tradecraftPanels: [
    ...["artisan", "mediator", "scholar", "survivalist"].map(field => ({
      field,
      tradecrafts: Object.keys(tradecrafts).filter(key => tradecrafts[key].field === field),
    })),
    { field: "prestige", tradecrafts: ["metaphysicist"] },
    { field: "prestige", tradecrafts: ["tinkerer"] },
  ],
};

preLocalizeObject("CONFIG.display.fieldsets", { keys: ["label"] });
preLocalizeObject("CONFIG.display.groups", { keys: ["label"] });
preLocalizeObject("CONFIG.display.sizes");
