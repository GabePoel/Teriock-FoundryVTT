import { preLocalizeObject } from "../../helpers/localization.mjs";
import executableContext from "./executable-context.mjs";
import metaphysicsContext from "./metaphysics-context.mjs";

const abilityContext = {
  ...executableContext,
  conjured: "TERIOCK.COMMON.Conjured",
  es: "TERIOCK.ABILITY.PROVISIONS.elderSorcery",
  "grant.only": "TERIOCK.ABILITY.FIELDS.grantOnly.label",
  "grant.use": "TERIOCK.ABILITY.FIELDS.grantUse.label",
  revealed: "TERIOCK.REVEALABLE.FIELDS.revealed.label",

  ap: "TERIOCK.ATTACK.FIELDS.attackPenalty.label",
  av0: "TERIOCK.PIERCING.ArmorVoiding",
  hit: "TERIOCK.ATTACK.FIELDS.hitBonus.label",
  ub: "TERIOCK.PIERCING.Unblockable",
  warded: "TERIOCK.ATTACK.FIELDS.warded.label",

  "expansion.range": "TERIOCK.ABILITY.FIELDS.expansion.range.label",
  range: "TERIOCK.ABILITY.FIELDS.range.label",

  "type.ability": "TYPES.ActiveEffect.ability",
};

export default abilityContext;

preLocalizeObject("ROLL_CONTEXT.ability");
Hooks.once("teriock.identifiersInit", () => {
  Object.entries(TERIOCK.CONFIG.ability.maneuver).forEach(([k, v]) => {
    abilityContext[`maneuver.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.ABILITY.maneuver", { name: v.label });
  });
  Object.entries(TERIOCK.CONFIG.ability.interaction).forEach(([k, v]) => {
    abilityContext[`interaction.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.ABILITY.interaction", { name: v.label });
  });
  Object.entries(TERIOCK.CONFIG.ability.delivery).forEach(([k, v]) => {
    abilityContext[`delivery.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.ABILITY.delivery", { name: v.label });
  });
  ["ball", "contact", "ranged", "ray", "strike", "touch"].forEach(k => {
    abilityContext[`delivery.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.ABILITY.delivery", {
      name: _loc(`TERIOCK.ABILITY.DELIVERY_PACKAGE.${k}`),
    });
  });
  Object.keys(TERIOCK.CONFIG.ability.targets).forEach(k => {
    abilityContext[`target.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.ABILITY.target", {
      name: TERIOCK.CONFIG.ability.targets[k].label,
    });
  });
  Object.values(TERIOCK.CONFIG.ability.maneuver).forEach(m => {
    Object.values(m.executionTimes).forEach(v => {
      abilityContext[`time.${v.slug}`] = _loc("TERIOCK.ROLL_CONTEXT.ABILITY.time", { name: v.label });
    });
  });
  Object.entries(TERIOCK.CONFIG.ability.expansion).forEach(([k, v]) => {
    abilityContext[`expansion.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.ABILITY.expansion", { name: v.label });
  });
  Object.entries(TERIOCK.CONFIG.attribute).forEach(([k, v]) => {
    const name = v.abbreviation;
    abilityContext[`feat.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.ABILITY.feat", { name });
    abilityContext[`expansion.feat.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.ABILITY.expansionFeat", { name });
  });
  Object.assign(abilityContext, TERIOCK.CONFIG.ability.provisions);
  Object.entries(TERIOCK.CONFIG.cost.tweaks).forEach(([k, v]) => {
    abilityContext[`tweak.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.ABILITY.tweak", { name: v.label });
  });
  Object.entries(TERIOCK.CONFIG.cost.components.keys).forEach(([k, v]) => {
    abilityContext[`component.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.ABILITY.component", { name: v });
  });
  Object.entries(TERIOCK.CONFIG.stat).forEach(([k, v]) => {
    abilityContext[`cost.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.ABILITY.cost", { name: v.label });
  });
  Object.entries(TERIOCK.CONFIG.class.archetypes).forEach(([k, v]) => {
    abilityContext[`rank.archetype.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.ABILITY.class", { name: v.label });
  });
  Object.entries(TERIOCK.CONFIG.class.classes).forEach(([k, v]) => {
    abilityContext[`rank.class.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.ABILITY.class", { name: v.label });
  });
  abilityContext["rank.number"] = _loc("TERIOCK.ROLL_CONTEXT.ABILITY.rankNumber");
});

Hooks.once("teriock.metaphysicsContextInit", () => {
  Object.assign(abilityContext, metaphysicsContext);
});
