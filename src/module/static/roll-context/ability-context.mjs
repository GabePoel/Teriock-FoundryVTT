import executableContext from "./executable-context.mjs";
import metaphysicsContext from "./metaphysics-context.mjs";

/** @returns {Record<string, string>} */
export default function abilityContext() {
  const context = {
    ...executableContext(),
    conjured: _loc("TERIOCK.COMMON.Conjured"),
    es: _loc("TERIOCK.ABILITY.PROVISIONS.elderSorcery"),
    "grant.only": _loc("TERIOCK.ABILITY.FIELDS.grantOnly.label"),
    "grant.use": _loc("TERIOCK.ABILITY.FIELDS.grantUse.label"),
    revealed: _loc("TERIOCK.REVEALABLE.FIELDS.revealed.label"),

    ap: _loc("TERIOCK.ATTACK.FIELDS.attackPenalty.label"),
    av0: _loc("TERIOCK.PIERCING.ArmorVoiding"),
    hit: _loc("TERIOCK.ATTACK.FIELDS.hitBonus.label"),
    ub: _loc("TERIOCK.PIERCING.Unblockable"),
    warded: _loc("TERIOCK.ATTACK.FIELDS.warded.label"),

    "expansion.range": _loc("TERIOCK.ABILITY.FIELDS.expansion.range.label"),
    range: _loc("TERIOCK.ABILITY.FIELDS.range.label"),

    "type.ability": _loc("TYPES.ActiveEffect.ability"),
    ...metaphysicsContext(),
  };
  Object.entries(TERIOCK.CONFIG.ability.maneuver).forEach(([k, v]) => {
    context[`maneuver.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.ABILITY.maneuver", { name: v.label });
  });
  Object.entries(TERIOCK.CONFIG.ability.interaction).forEach(([k, v]) => {
    context[`interaction.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.ABILITY.interaction", { name: v.label });
  });
  Object.entries(TERIOCK.CONFIG.ability.delivery).forEach(([k, v]) => {
    context[`delivery.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.ABILITY.delivery", { name: v.label });
  });
  ["ball", "contact", "ranged", "ray", "strike", "touch"].forEach(k => {
    context[`delivery.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.ABILITY.delivery", {
      name: _loc(`TERIOCK.ABILITY.DELIVERY_PACKAGE.${k}`),
    });
  });
  Object.keys(TERIOCK.CONFIG.ability.targets).forEach(k => {
    context[`target.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.ABILITY.target", {
      name: TERIOCK.CONFIG.ability.targets[k].label,
    });
  });
  Object.values(TERIOCK.CONFIG.ability.maneuver).forEach(m => {
    Object.values(m.executionTimes).forEach(v => {
      context[`time.${v.slug}`] = _loc("TERIOCK.ROLL_CONTEXT.ABILITY.time", { name: v.label });
    });
  });
  Object.entries(TERIOCK.CONFIG.ability.expansion).forEach(([k, v]) => {
    context[`expansion.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.ABILITY.expansion", { name: v.label });
  });
  Object.entries(TERIOCK.CONFIG.attribute).forEach(([k, v]) => {
    const name = v.abbreviation;
    context[`feat.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.ABILITY.feat", { name });
    context[`expansion.feat.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.ABILITY.expansionFeat", { name });
  });
  Object.assign(context, TERIOCK.CONFIG.ability.provisions);
  Object.entries(TERIOCK.CONFIG.cost.tweaks).forEach(([k, v]) => {
    context[`tweak.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.ABILITY.tweak", { name: v.label });
  });
  Object.entries(TERIOCK.CONFIG.cost.components.keys).forEach(([k, v]) => {
    context[`component.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.ABILITY.component", { name: v });
  });
  Object.entries(TERIOCK.CONFIG.stat).forEach(([k, v]) => {
    context[`cost.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.ABILITY.cost", { name: v.label });
  });
  for (const type of ["archetype", "class", "specialization"]) {
    Object.entries(game.teriock.identifiers.getNames(type, { permission: "LIMITED" })).forEach(([k, name]) => {
      context[`rank.${type}.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.ABILITY.class", { name });
    });
  }
  context["rank.number"] = _loc("TERIOCK.ROLL_CONTEXT.ABILITY.rankNumber");
  Hooks.callAll("teriock.buildAbilityRollContext", context);
  return context;
}
