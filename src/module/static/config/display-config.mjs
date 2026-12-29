import { preLocalizeObject } from "../../helpers/localization.mjs";
import { icons } from "../display/_module.mjs";
import tradecraftConfig from "./tradecraft-config.mjs";

const { manifest } = icons;
const { tradecrafts } = tradecraftConfig;

export default {
  // no sort
  fieldsets: {
    executionTime: { label: "TERIOCK.SHEETS.SECTIONS.executionTime" },
    interaction: { label: "TERIOCK.SHEETS.SECTIONS.interaction" },
    delivery: { label: "TERIOCK.SHEETS.SECTIONS.delivery" },
    attack: { label: "TERIOCK.SHEETS.SECTIONS.attack", sort: true },
    damage: { label: "TERIOCK.SHEETS.SECTIONS.damage" },
    range: { label: "TERIOCK.SHEETS.SECTIONS.range" },
    defense: { label: "TERIOCK.SHEETS.SECTIONS.defense", sort: true },
    targeting: { label: "TERIOCK.SHEETS.SECTIONS.targeting", sort: true },
    duration: { label: "TERIOCK.SHEETS.SECTIONS.duration" },
    expansion: { label: "TERIOCK.SHEETS.SECTIONS.expansion" },
    granter: { label: "TERIOCK.SHEETS.SECTIONS.granter", sort: true },
    primary: { label: "TERIOCK.SHEETS.SECTIONS.primary" },
    tweaks: { label: "TERIOCK.SHEETS.SECTIONS.tweaks", sort: true },
    quantity: { label: "TERIOCK.SHEETS.SECTIONS.quantity" },
    ammunition: { label: "TERIOCK.SHEETS.SECTIONS.ammunition" },
    carrying: { label: "TERIOCK.SHEETS.SECTIONS.carrying", sort: true },
    storage: { label: "TERIOCK.SHEETS.SECTIONS.storage" },
    value: { label: "TERIOCK.SHEETS.SECTIONS.value" },
    attunement: { label: "TERIOCK.SHEETS.SECTIONS.attunement", sort: true },
    statDice: { label: "TERIOCK.SHEETS.SECTIONS.statDice" },
    lifespan: { label: "TERIOCK.SHEETS.SECTIONS.lifespan" },
    size: { label: "TERIOCK.SHEETS.SECTIONS.size" },
    upgrades: { label: "TERIOCK.SHEETS.SECTIONS.upgrades" },
    class: { label: "TERIOCK.SHEETS.SECTIONS.class" },
    suppression: { label: "TERIOCK.SHEETS.SECTIONS.suppression", sort: true },
    affiliation: { label: "TERIOCK.SHEETS.SECTIONS.affiliation" },
    classification: { label: "TERIOCK.SHEETS.SECTIONS.classification" },
    taxonomy: { label: "TERIOCK.SHEETS.SECTIONS.taxonomy" },
    metaphysics: { label: "TERIOCK.SHEETS.SECTIONS.metaphysics", sort: true },
    levels: { label: "TERIOCK.SHEETS.SECTIONS.levels", sort: true },
    appearance: { label: "TERIOCK.SHEETS.SECTIONS.appearance", sort: true },
    transfer: { label: "TERIOCK.SHEETS.SECTIONS.transfer" },
    execution: { label: "TERIOCK.SHEETS.SECTIONS.execution", sort: true },
    hack: { label: "TERIOCK.SHEETS.SECTIONS.hack", sort: true },
    equipment: { label: "TERIOCK.SHEETS.SECTIONS.equipment" },
    status: { label: "TERIOCK.SHEETS.SECTIONS.status", sort: true },
  },
  // no sort
  groups: {
    general: { icon: manifest.ui.configure, label: "TERIOCK.SHEETS.SECTIONS.general" },
    execution: { icon: manifest.ability.execution, label: "TERIOCK.SHEETS.SECTIONS.execution" },
    costs: { icon: manifest.ability.cost, label: "TERIOCK.SHEETS.SECTIONS.costs" },
    combat: { icon: manifest.interaction.attack, label: "TERIOCK.SHEETS.SECTIONS.combat" },
    load: { icon: manifest.armament.load, label: "TERIOCK.SHEETS.SECTIONS.load" },
    consumption: { icon: manifest.ui.quantity, label: "TERIOCK.SHEETS.SECTIONS.consumption" },
    stats: { icon: manifest.ui.dice, label: "TERIOCK.SHEETS.SECTIONS.stats" },
    biology: { icon: manifest.species.lifespan, label: "TERIOCK.SHEETS.SECTIONS.biology" },
    effect: { icon: manifest.document.effect, label: "TERIOCK.SHEETS.SECTIONS.effect" },
    tags: { icon: manifest.ui.tags, label: "TERIOCK.SHEETS.SECTIONS.tags" },
    morph: { icon: manifest.effect.morph, label: "TERIOCK.SHEETS.SECTIONS.morph" },
  },
  // no sort
  sizes: {
    tiny: "TERIOCK.SHEETS.CARD_SIZES.tiny",
    small: "TERIOCK.SHEETS.CARD_SIZES.small",
    medium: "TERIOCK.SHEETS.CARD_SIZES.medium",
    large: "TERIOCK.SHEETS.CARD_SIZES.large",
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
