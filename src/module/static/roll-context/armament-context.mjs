import { categorySuggestions } from "../../data/fields/tools/suggestions.mjs";
import consumableContext from "./consumable-context.mjs";
import executableContext from "./executable-context.mjs";

/** @returns {Record<string, string>} */
export default function armamentContext() {
  const context = {
    ...consumableContext(),
    ...executableContext(),
    armament: _loc("TYPES.Item.armament"),
    "type.body": _loc("TYPES.Item.body"),
    "type.equipment": _loc("TYPES.Item.equipment"),

    av: _loc("TERIOCK.ARMAMENT.FIELDS.av.raw.label"),
    bv: _loc("TERIOCK.ARMAMENT.FIELDS.bv.raw.label"),
    dmg: _loc("TERIOCK.ARMAMENT.FIELDS.damage.label"),
    "dmg.2h": _loc("TERIOCK.ARMAMENT.FIELDS.damage.twoHanded.label"),
    range: _loc("TERIOCK.ROLL_CONTEXT.ARMAMENT.longRange"),
    "range.long": _loc("TERIOCK.ROLL_CONTEXT.ARMAMENT.longRange"),
    "range.melee": _loc("TERIOCK.RANGE.Melee"),
    "range.ranged": _loc("TERIOCK.RANGE.Ranged"),
    "range.reach": _loc("TERIOCK.ARMAMENT.FIELDS.range.reach.raw.label"),
    "range.short": _loc("TERIOCK.ARMAMENT.FIELDS.range.short.raw.label"),
    "spell-turning": _loc("TERIOCK.ARMAMENT.FIELDS.spellTurning.label"),
    vitals: _loc("TERIOCK.ARMAMENT.FIELDS.vitals.label"),

    attuned: _loc("TERIOCK.ATTUNEMENT.Attuned"),
    dampened: _loc("TERIOCK.EQUIPMENT.FIELDS.dampened.label"),
    destroyed: _loc("TERIOCK.EQUIPMENT.FIELDS.destroyed.label"),
    "equipment.type": _loc("TERIOCK.EQUIPMENT.FIELDS.equipmentType.label"),
    equipped: _loc("TERIOCK.EQUIPMENT.FIELDS.equipped.label"),
    glued: _loc("TERIOCK.EQUIPMENT.FIELDS.glued.label"),
    identified: _loc("TERIOCK.EQUIPMENT.FIELDS.identification.identified.label"),
    price: _loc("TERIOCK.PRICE.FIELDS.price.label"),
    read: _loc("TERIOCK.ROLL_CONTEXT.ARMAMENT.read"),
    shattered: _loc("TERIOCK.EQUIPMENT.FIELDS.shattered.label"),
    stashed: _loc("TERIOCK.EQUIPMENT.FIELDS.stashed.label"),
    "str.min": _loc("TERIOCK.EQUIPMENT.FIELDS.minStr.label"),

    storage: _loc("TERIOCK.ROLL_CONTEXT.ARMAMENT.storage"),
    "storage.count": _loc("TERIOCK.EQUIPMENT.FIELDS.storage.count.value.label"),
    "storage.count.max": _loc("TERIOCK.EQUIPMENT.FIELDS.storage.count.max.label"),
    "storage.count.over": _loc("TERIOCK.EQUIPMENT.FIELDS.storage.count.max.over"),
    "storage.weight": _loc("TERIOCK.EQUIPMENT.FIELDS.storage.weight.value.label"),
    "storage.weight.max": _loc("TERIOCK.EQUIPMENT.FIELDS.storage.weight.max.label"),
    "storage.weight.mult": _loc("TERIOCK.EQUIPMENT.FIELDS.storage.weight.multiplier.label"),
    "storage.weight.over": _loc("TERIOCK.EQUIPMENT.FIELDS.storage.weight.max.over"),
    tier: _loc("TERIOCK.ATTUNABLE.FIELDS.tier.raw.label"),
    weight: _loc("TERIOCK.EQUIPMENT.FIELDS.weight.label"),
  };
  Object.entries(game.teriock.identifiers.getNames("style", { permission: "LIMITED" })).forEach(([k, name]) => {
    context[`style.${k}`] = _loc("TERIOCK.ARMAMENT.NamedStyle", { name });
  });
  Object.entries(game.teriock.identifiers.getNames("damage", { permission: "LIMITED" })).forEach(([k, name]) => {
    context[`dmg.type.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.ARMAMENT.damageType", { name });
  });
  Object.entries(game.teriock.identifiers.getNames("property", { permission: "LIMITED" })).forEach(([k, name]) => {
    context[`property.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.ARMAMENT.property", { name });
  });
  Object.values(TERIOCK.CONFIG.command).filter(v => v.numeric).forEach(v => {
    context[`command.${v.slug}`] = _loc("TERIOCK.ROLL_CONTEXT.ARMAMENT.command", { name: v.label });
  });
  Object.entries(categorySuggestions("classification")).forEach(([k, name]) => {
    context[`classification.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.ARMAMENT.classification", { name });
  });
  Object.entries(game.teriock.equipmentTypes.getNames()).forEach(([k, name]) => {
    context[`equipment.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.ARMAMENT.equipment", { name });
  });
  Hooks.callAll("teriock.buildArmamentRollContext", context);
  return context;
}
