import { categorySuggestions } from "../../data/fields/tools/suggestions.mjs";
import { preLocalizeObject } from "../../helpers/localization.mjs";
import consumableContext from "./consumable-context.mjs";
import executableContext from "./executable-context.mjs";

const armamentContext = {
  ...consumableContext,
  ...executableContext,
  armament: "TYPES.Item.armament",
  "type.body": "TYPES.Item.body",
  "type.equipment": "TYPES.Item.equipment",

  av: "TERIOCK.ARMAMENT.FIELDS.av.raw.label",
  bv: "TERIOCK.ARMAMENT.FIELDS.bv.raw.label",
  dmg: "TERIOCK.ARMAMENT.FIELDS.damage.label",
  "dmg.2h": "TERIOCK.ARMAMENT.FIELDS.damage.twoHanded.label",
  range: "TERIOCK.ROLL_CONTEXT.ARMAMENT.longRange",
  "range.long": "TERIOCK.ROLL_CONTEXT.ARMAMENT.longRange",
  "range.melee": "TERIOCK.RANGE.Melee",
  "range.ranged": "TERIOCK.RANGE.Ranged",
  "range.reach": "TERIOCK.ARMAMENT.FIELDS.range.reach.raw.label",
  "range.short": "TERIOCK.ARMAMENT.FIELDS.range.short.raw.label",
  "spell-turning": "TERIOCK.ARMAMENT.FIELDS.spellTurning.label",
  vitals: "TERIOCK.ARMAMENT.FIELDS.vitals.label",

  attuned: "TERIOCK.ATTUNEMENT.Attuned",
  dampened: "TERIOCK.EQUIPMENT.FIELDS.dampened.label",
  destroyed: "TERIOCK.EQUIPMENT.FIELDS.destroyed.label",
  "equipment.type": "TERIOCK.EQUIPMENT.FIELDS.equipmentType.label",
  equipped: "TERIOCK.EQUIPMENT.FIELDS.equipped.label",
  glued: "TERIOCK.EQUIPMENT.FIELDS.glued.label",
  identified: "TERIOCK.EQUIPMENT.FIELDS.identification.identified.label",
  price: "TERIOCK.PRICE.FIELDS.price.label",
  read: "TERIOCK.ROLL_CONTEXT.ARMAMENT.read",
  shattered: "TERIOCK.EQUIPMENT.FIELDS.shattered.label",
  stashed: "TERIOCK.EQUIPMENT.FIELDS.stashed.label",
  "str.min": "TERIOCK.EQUIPMENT.FIELDS.minStr.label",

  storage: "TERIOCK.ROLL_CONTEXT.ARMAMENT.storage",
  "storage.count": "TERIOCK.EQUIPMENT.FIELDS.storage.count.value.label",
  "storage.count.max": "TERIOCK.EQUIPMENT.FIELDS.storage.count.max.label",
  "storage.count.over": "TERIOCK.EQUIPMENT.FIELDS.storage.count.max.over",
  "storage.weight": "TERIOCK.EQUIPMENT.FIELDS.storage.weight.value.label",
  "storage.weight.max": "TERIOCK.EQUIPMENT.FIELDS.storage.weight.max.label",
  "storage.weight.mult": "TERIOCK.EQUIPMENT.FIELDS.storage.weight.multiplier.label",
  "storage.weight.over": "TERIOCK.EQUIPMENT.FIELDS.storage.weight.max.over",
  tier: "TERIOCK.ATTUNABLE.FIELDS.tier.raw.label",
  weight: "TERIOCK.EQUIPMENT.FIELDS.weight.label",
};

export default armamentContext;

preLocalizeObject("ROLL_CONTEXT.armament");
Hooks.once("teriock.identifiersInit", () => {
  Object.entries(game.teriock.identifiers.getNames("style", { permission: "LIMITED" })).forEach(([k, name]) => {
    armamentContext[`style.${k}`] = _loc("TERIOCK.ARMAMENT.NamedStyle", { name });
  });
  Object.entries(game.teriock.identifiers.getNames("damage", { permission: "LIMITED" })).forEach(([k, name]) => {
    armamentContext[`dmg.type.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.ARMAMENT.damageType", { name });
  });
  Object.entries(game.teriock.identifiers.getNames("property", { permission: "LIMITED" })).forEach(([k, name]) => {
    armamentContext[`property.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.ARMAMENT.property", { name });
  });
  Object.values(TERIOCK.CONFIG.command).filter(v => v.numeric).forEach(v => {
    armamentContext[`command.${v.slug}`] = _loc("TERIOCK.ROLL_CONTEXT.ARMAMENT.command", { name: v.label });
  });
  Object.entries(categorySuggestions("classification")).forEach(([k, name]) => {
    armamentContext[`classification.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.ARMAMENT.classification", { name });
  });
  game.teriock.identifiers.equipmentTypes.entries().filter(([, e]) => e.name).forEach(([k, e]) => {
    armamentContext[`equipment.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.ARMAMENT.equipment", { name: e.name });
  });
});
