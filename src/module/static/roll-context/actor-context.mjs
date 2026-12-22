import { categorySuggestions } from "../../data/fields/tools/suggestions.mjs";
import { preLocalizeObject } from "../../helpers/localization.mjs";
import affiliationContext from "./affiliation-context.mjs";
import taxonomyContext from "./taxonomy-context.mjs";

const actorContext = {
  name: "DOCUMENT.FIELDS.name.label",

  br: "TERIOCK.ACTOR.FIELDS.scaling.br.label",
  c: "TERIOCK.ACTOR.FIELDS.scaling.c.label",
  f: "TERIOCK.ACTOR.FIELDS.scaling.f.label",
  lvl: "TERIOCK.ACTOR.FIELDS.scaling.lvl.label",
  p: "TERIOCK.ACTOR.FIELDS.scaling.p.label",
  scale: "TERIOCK.ACTOR.FIELDS.scaling.scale.label",

  hp: "TERIOCK.ACTOR.FIELDS.hp.value.label",
  "hp.dice": "TERIOCK.ROLL_CONTEXT.STAT_DICE.hpRemaining",
  "hp.dice.largest": "TERIOCK.ROLL_CONTEXT.STAT_DICE.hpLargest",
  "hp.dice.max": "TERIOCK.ROLL_CONTEXT.STAT_DICE.hpMax",
  "hp.dice.smallest": "TERIOCK.ROLL_CONTEXT.STAT_DICE.hpSmallest",
  "hp.max": "TERIOCK.ACTOR.FIELDS.hp.max.label",
  "hp.min": "TERIOCK.ACTOR.FIELDS.hp.min.label",
  "hp.morganti": "TERIOCK.ACTOR.FIELDS.hp.morganti.label",
  "hp.temp": "TERIOCK.ACTOR.FIELDS.hp.temp.label",

  mp: "TERIOCK.ACTOR.FIELDS.mp.value.label",
  "mp.dice": "TERIOCK.ROLL_CONTEXT.STAT_DICE.mpRemaining",
  "mp.dice.largest": "TERIOCK.ROLL_CONTEXT.STAT_DICE.mpLargest",
  "mp.dice.max": "TERIOCK.ROLL_CONTEXT.STAT_DICE.mpMax",
  "mp.dice.smallest": "TERIOCK.ROLL_CONTEXT.STAT_DICE.mpSmallest",
  "mp.max": "TERIOCK.ACTOR.FIELDS.mp.max.label",
  "mp.min": "TERIOCK.ACTOR.FIELDS.mp.min.label",
  "mp.morganti": "TERIOCK.ACTOR.FIELDS.mp.morganti.label",
  "mp.temp": "TERIOCK.ACTOR.FIELDS.mp.temp.label",

  lp: "TERIOCK.ACTOR.FIELDS.lp.value.label",
  "lp.max": "TERIOCK.ACTOR.FIELDS.lp.max.label",
  "lp.min": "TERIOCK.ACTOR.FIELDS.lp.min.label",

  pres: "TERIOCK.ACTOR.FIELDS.presence.max.label",
  "pres.unused": "TERIOCK.ACTOR.FIELDS.presence.unused.label",
  "pres.used": "TERIOCK.ACTOR.FIELDS.presence.used.label",

  size: "TERIOCK.ACTOR.FIELDS.size.value.label",
  "size.reach": "TERIOCK.ROLL_CONTEXT.ACTOR.reach",
  speed: "TERIOCK.ACTOR.FIELDS.speed.label",
  weight: "TERIOCK.ACTOR.FIELDS.weight.label",

  carry: "TERIOCK.ROLL_CONTEXT.ACTOR.carried",
  "carry.factor": "TERIOCK.ACTOR.CARRYING.Factor",
  "carry.heavy": "TERIOCK.ACTOR.CARRYING.HeavyCapacity",
  "carry.heavy.hit": "TERIOCK.ACTOR.ENCUMBRANCE.2",
  "carry.light": "TERIOCK.ACTOR.CARRYING.LightCapacity",
  "carry.light.hit": "TERIOCK.ACTOR.ENCUMBRANCE.1",
  "carry.max": "TERIOCK.ACTOR.CARRYING.MaxCapacity",
  "carry.max.hit": "TERIOCK.ACTOR.ENCUMBRANCE.3",

  a: "TERIOCK.ROLL_CONTEXT.EXECUTION.a",
  ac: "TERIOCK.ACTOR.FIELDS.defense.ac.label",
  ap: "TERIOCK.ATTACK.FIELDS.attackPenalty.label",
  av: "TERIOCK.ACTOR.FIELDS.defense.av.value.label",
  "av.base": "TERIOCK.ACTOR.FIELDS.defense.av.base.label",
  "av.nat": "TERIOCK.ACTOR.FIELDS.defense.av.nat.label",
  "av.worn": "TERIOCK.ACTOR.FIELDS.defense.av.worn.label",
  av0: "TERIOCK.PIERCING.ArmorVoiding",
  bv: "TERIOCK.ACTOR.FIELDS.defense.bv.label",
  cc: "TERIOCK.ACTOR.FIELDS.defense.cc.label",
  h: "TERIOCK.ROLL_CONTEXT.EXECUTION.h",
  hit: "TERIOCK.ATTACK.FIELDS.hitBonus.label",
  m: "TERIOCK.ROLL_CONTEXT.EXECUTION.m",
  sb: "TERIOCK.ACTOR.FIELDS.offense.sb.label",
  ub: "TERIOCK.PIERCING.Unblockable",
  warded: "TERIOCK.ATTACK.FIELDS.warded.label",

  "bag.pull": "TERIOCK.ACTOR.FIELDS.deathBag.pull.label",
  "bag.stones": "TERIOCK.ROLL_CONTEXT.ACTOR.stones",

  curses: "TERIOCK.ROLL_CONTEXT.ACTOR.curses",
  "curses.max": "TERIOCK.ACTOR.FIELDS.curses.max.label",
  rotators: "TERIOCK.ROLL_CONTEXT.ACTOR.rotators",
  "rotators.max": "TERIOCK.ACTOR.FIELDS.rotators.max.label",

  "detection.hiding": "TERIOCK.ACTOR.FIELDS.detection.hiding.label",
  "detection.perceiving": "TERIOCK.ACTOR.FIELDS.detection.perceiving.label",

  social: "TERIOCK.SOCIAL_STATUS.FIELDS.socialStatus.label",

  money: "TERIOCK.ACTOR.FIELDS.money.total.label",
  "money.currency": "TERIOCK.ACTOR.FIELDS.money.physical.label",
  "money.debt": "TERIOCK.ACTOR.FIELDS.money.debt.label",
};

export default actorContext;

preLocalizeObject("ROLL_CONTEXT.actor");

Hooks.once("teriock.affiliationContextInit", () => {
  Object.assign(actorContext, affiliationContext);
});
Hooks.once("teriock.taxonomyContextInit", () => {
  Object.assign(actorContext, taxonomyContext);
});

Hooks.once("teriock.identifiersInit", () => {
  Object.keys(CONFIG.Actor.dataModels).forEach((k) => {
    actorContext[`type.${k}`] = _loc(`TYPES.Actor.${k}`);
  });
  Object.keys(TERIOCK.CONFIG.deathBag.stones).forEach((color) => {
    actorContext[`bag.stones.${color}`] = _loc("TERIOCK.DEATH_BAG.ColorStones", {
      color: _loc(`TERIOCK.DEATH_BAG.COLORS.${color}`),
    });
  });
  Object.entries(TERIOCK.CONFIG.attribute).forEach(([k, v]) => {
    const name = v.abbreviation;
    Object.assign(actorContext, {
      [`${k}.c`]: _loc("TERIOCK.ROLL_CONTEXT.MOD.c", { name }),
      [`${k}.fluent`]: _loc("TERIOCK.ROLL_CONTEXT.MOD.fluent", { name }),
      [`${k}.passive`]: _loc("TERIOCK.ROLL_CONTEXT.MOD.passive", { name }),
      [`${k}.proficient`]: _loc("TERIOCK.ROLL_CONTEXT.MOD.proficient", { name }),
      [`${k}.score`]: _loc("TERIOCK.ROLL_CONTEXT.MOD.score", { name }),
    });
  });
  const initiative = _loc("TERIOCK.ACTOR.SIDEBAR.Initiative");
  Object.assign(actorContext, {
    "initiative.c": _loc("TERIOCK.ROLL_CONTEXT.MOD.c", { name: initiative }),
    "initiative.fluent": _loc("TERIOCK.ROLL_CONTEXT.MOD.fluent", { name: initiative }),
    "initiative.proficient": _loc("TERIOCK.ROLL_CONTEXT.MOD.proficient", { name: initiative }),
  });
  Object.entries(TERIOCK.CONFIG.tradecraft.tradecrafts).forEach(([k, v]) => {
    const name = v.label;
    Object.assign(actorContext, {
      [`tradecraft.${k}.c`]: _loc("TERIOCK.ROLL_CONTEXT.MOD.c", { name }),
      [`tradecraft.${k}.fluent`]: _loc("TERIOCK.ROLL_CONTEXT.MOD.fluent", { name }),
      [`tradecraft.${k}.proficient`]: _loc("TERIOCK.ROLL_CONTEXT.MOD.proficient", { name }),
      [`tradecraft.${k}.score`]: _loc("TERIOCK.ROLL_CONTEXT.MOD.score", { name }),
    });
  });
  Object.entries(TERIOCK.CONFIG.hack).forEach(([k, v]) => {
    Object.assign(actorContext, { [`hacks.${k}`]: _loc("TERIOCK.ROLL_CONTEXT.ACTOR.hack", { part: v.part }) });
  });
  Object.entries(TERIOCK.CONFIG.class.classes).forEach(([k, v]) => {
    Object.assign(actorContext, { [`ranks.class.${k}`]: _loc("TERIOCK.ROLL_CONTEXT.ACTOR.rank", { name: v.label }) });
  });
  Object.entries(TERIOCK.CONFIG.class.archetypes).forEach(([k, v]) => {
    Object.assign(actorContext, {
      [`ranks.archetype.${k}`]: _loc("TERIOCK.ROLL_CONTEXT.ACTOR.archetype", { name: v.label }),
    });
  });
  Object.values(TERIOCK.CONFIG.actor.movement).forEach(v => {
    Object.assign(actorContext, {
      [`speed.${v.slug}`]: _loc("TERIOCK.ROLL_CONTEXT.ACTOR.speedAdjustment", { type: v.label }),
    });
  });
  Object.values(TERIOCK.CONFIG.currency).forEach(v => {
    Object.assign(actorContext, {
      [`money.currency.${v.code}`]: _loc("TERIOCK.ROLL_CONTEXT.ACTOR.currency", { name: v.label }),
    });
  });
  Object.entries(game.teriock.identifiers.getNames("species", { permission: "LIMITED" })).forEach(([k, name]) => {
    Object.assign(actorContext, { [`species.${k}`]: _loc("TERIOCK.ROLL_CONTEXT.ACTOR.species", { name }) });
  });
  Object.entries(TERIOCK.CONFIG.actor.senses).forEach(([k, v]) => {
    Object.assign(actorContext, { [`sense.${k}`]: _loc("TERIOCK.ACTOR.NamedSenseRange", { name: v.label }) });
  });
  Object.entries(categorySuggestions("terrain")).forEach(([k, name]) => {
    Object.assign(actorContext, { [`terrain.${k}`]: _loc("TERIOCK.ROLL_CONTEXT.ACTOR.terrain", { name }) });
  });
  Object.entries(TERIOCK.STATUSES.conditions).forEach(([k, v]) => {
    Object.assign(actorContext, { [`condition.${k}`]: v.name });
  });
});
