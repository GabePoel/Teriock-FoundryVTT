import { categorySuggestions } from "../../data/fields/tools/suggestions.mjs";
import affiliationContext from "./affiliation-context.mjs";
import taxonomyContext from "./taxonomy-context.mjs";

/** @returns {Record<string, string>} */
export default function actorContext() {
  const context = {
    name: _loc("DOCUMENT.FIELDS.name.label"),

    br: _loc("TERIOCK.ACTOR.FIELDS.scaling.br.label"),
    c: _loc("TERIOCK.ACTOR.FIELDS.scaling.c.label"),
    f: _loc("TERIOCK.ACTOR.FIELDS.scaling.f.label"),
    lvl: _loc("TERIOCK.ACTOR.FIELDS.scaling.lvl.label"),
    p: _loc("TERIOCK.ACTOR.FIELDS.scaling.p.label"),
    scale: _loc("TERIOCK.ACTOR.FIELDS.scaling.scale.label"),

    hp: _loc("TERIOCK.ACTOR.FIELDS.hp.value.label"),
    "hp.dice": _loc("TERIOCK.ROLL_CONTEXT.STAT_DICE.hpRemaining"),
    "hp.dice.largest": _loc("TERIOCK.ROLL_CONTEXT.STAT_DICE.hpLargest"),
    "hp.dice.max": _loc("TERIOCK.ROLL_CONTEXT.STAT_DICE.hpMax"),
    "hp.dice.smallest": _loc("TERIOCK.ROLL_CONTEXT.STAT_DICE.hpSmallest"),
    "hp.max": _loc("TERIOCK.ACTOR.FIELDS.hp.max.label"),
    "hp.min": _loc("TERIOCK.ACTOR.FIELDS.hp.min.label"),
    "hp.morganti": _loc("TERIOCK.ACTOR.FIELDS.hp.morganti.label"),
    "hp.temp": _loc("TERIOCK.ACTOR.FIELDS.hp.temp.label"),

    mp: _loc("TERIOCK.ACTOR.FIELDS.mp.value.label"),
    "mp.dice": _loc("TERIOCK.ROLL_CONTEXT.STAT_DICE.mpRemaining"),
    "mp.dice.largest": _loc("TERIOCK.ROLL_CONTEXT.STAT_DICE.mpLargest"),
    "mp.dice.max": _loc("TERIOCK.ROLL_CONTEXT.STAT_DICE.mpMax"),
    "mp.dice.smallest": _loc("TERIOCK.ROLL_CONTEXT.STAT_DICE.mpSmallest"),
    "mp.max": _loc("TERIOCK.ACTOR.FIELDS.mp.max.label"),
    "mp.min": _loc("TERIOCK.ACTOR.FIELDS.mp.min.label"),
    "mp.morganti": _loc("TERIOCK.ACTOR.FIELDS.mp.morganti.label"),
    "mp.temp": _loc("TERIOCK.ACTOR.FIELDS.mp.temp.label"),

    lp: _loc("TERIOCK.ACTOR.FIELDS.lp.value.label"),
    "lp.max": _loc("TERIOCK.ACTOR.FIELDS.lp.max.label"),
    "lp.min": _loc("TERIOCK.ACTOR.FIELDS.lp.min.label"),

    pres: _loc("TERIOCK.ACTOR.FIELDS.presence.max.label"),
    "pres.unused": _loc("TERIOCK.ACTOR.FIELDS.presence.unused.label"),
    "pres.used": _loc("TERIOCK.ACTOR.FIELDS.presence.used.label"),

    size: _loc("TERIOCK.ACTOR.FIELDS.size.value.label"),
    "size.reach": _loc("TERIOCK.ROLL_CONTEXT.ACTOR.reach"),
    speed: _loc("TERIOCK.ACTOR.FIELDS.speed.label"),
    weight: _loc("TERIOCK.ACTOR.FIELDS.weight.label"),

    carry: _loc("TERIOCK.ROLL_CONTEXT.ACTOR.carried"),
    "carry.factor": _loc("TERIOCK.ACTOR.CARRYING.Factor"),
    "carry.heavy": _loc("TERIOCK.ACTOR.CARRYING.HeavyCapacity"),
    "carry.heavy.hit": _loc("TERIOCK.ACTOR.ENCUMBRANCE.2"),
    "carry.light": _loc("TERIOCK.ACTOR.CARRYING.LightCapacity"),
    "carry.light.hit": _loc("TERIOCK.ACTOR.ENCUMBRANCE.1"),
    "carry.max": _loc("TERIOCK.ACTOR.CARRYING.MaxCapacity"),
    "carry.max.hit": _loc("TERIOCK.ACTOR.ENCUMBRANCE.3"),

    a: _loc("TERIOCK.ROLL_CONTEXT.EXECUTION.a"),
    ac: _loc("TERIOCK.ACTOR.FIELDS.defense.ac.label"),
    ap: _loc("TERIOCK.ATTACK.FIELDS.attackPenalty.label"),
    av: _loc("TERIOCK.ACTOR.FIELDS.defense.av.value.label"),
    "av.base": _loc("TERIOCK.ACTOR.FIELDS.defense.av.base.label"),
    "av.nat": _loc("TERIOCK.ACTOR.FIELDS.defense.av.nat.label"),
    "av.worn": _loc("TERIOCK.ACTOR.FIELDS.defense.av.worn.label"),
    av0: _loc("TERIOCK.PIERCING.ArmorVoiding"),
    bv: _loc("TERIOCK.ACTOR.FIELDS.defense.bv.label"),
    cc: _loc("TERIOCK.ACTOR.FIELDS.defense.cc.label"),
    h: _loc("TERIOCK.ROLL_CONTEXT.EXECUTION.h"),
    hit: _loc("TERIOCK.ATTACK.FIELDS.hitBonus.label"),
    m: _loc("TERIOCK.ROLL_CONTEXT.EXECUTION.m"),
    sb: _loc("TERIOCK.ACTOR.FIELDS.offense.sb.label"),
    ub: _loc("TERIOCK.PIERCING.Unblockable"),
    warded: _loc("TERIOCK.ATTACK.FIELDS.warded.label"),

    "bag.pull": _loc("TERIOCK.ACTOR.FIELDS.deathBag.pull.label"),
    "bag.stones": _loc("TERIOCK.ROLL_CONTEXT.ACTOR.stones"),

    curses: _loc("TERIOCK.ROLL_CONTEXT.ACTOR.curses"),
    "curses.max": _loc("TERIOCK.ACTOR.FIELDS.curses.max.label"),
    rotators: _loc("TERIOCK.ROLL_CONTEXT.ACTOR.rotators"),
    "rotators.max": _loc("TERIOCK.ACTOR.FIELDS.rotators.max.label"),

    "detection.hiding": _loc("TERIOCK.ACTOR.FIELDS.detection.hiding.label"),
    "detection.perceiving": _loc("TERIOCK.ACTOR.FIELDS.detection.perceiving.label"),

    social: _loc("TERIOCK.SOCIAL_STATUS.FIELDS.socialStatus.label"),

    money: _loc("TERIOCK.ACTOR.FIELDS.money.total.label"),
    "money.currency": _loc("TERIOCK.ACTOR.FIELDS.money.physical.label"),
    "money.debt": _loc("TERIOCK.ACTOR.FIELDS.money.debt.label"),
    ...affiliationContext(),
    ...taxonomyContext(),
  };
  Object.keys(CONFIG.Actor.dataModels).forEach((k) => {
    context[`type.${k}`] = _loc(`TYPES.Actor.${k}`);
  });
  Object.keys(TERIOCK.CONFIG.deathBag.stones).forEach((color) => {
    context[`bag.stones.${color}`] = _loc("TERIOCK.DEATH_BAG.ColorStones", {
      color: _loc(`TERIOCK.DEATH_BAG.COLORS.${color}`),
    });
  });
  Object.entries(TERIOCK.CONFIG.attribute).forEach(([k, v]) => {
    const name = v.abbreviation;
    Object.assign(context, {
      [`${k}.c`]: _loc("TERIOCK.ROLL_CONTEXT.MOD.c", { name }),
      [`${k}.fluent`]: _loc("TERIOCK.ROLL_CONTEXT.MOD.fluent", { name }),
      [`${k}.passive`]: _loc("TERIOCK.ROLL_CONTEXT.MOD.passive", { name }),
      [`${k}.proficient`]: _loc("TERIOCK.ROLL_CONTEXT.MOD.proficient", { name }),
      [`${k}.score`]: _loc("TERIOCK.ROLL_CONTEXT.MOD.score", { name }),
    });
  });
  const initiative = _loc("TERIOCK.ACTOR.SIDEBAR.Initiative");
  Object.assign(context, {
    "initiative.c": _loc("TERIOCK.ROLL_CONTEXT.MOD.c", { name: initiative }),
    "initiative.fluent": _loc("TERIOCK.ROLL_CONTEXT.MOD.fluent", { name: initiative }),
    "initiative.proficient": _loc("TERIOCK.ROLL_CONTEXT.MOD.proficient", { name: initiative }),
  });
  Object.entries(TERIOCK.CONFIG.tradecraft.tradecrafts).forEach(([k, v]) => {
    const name = v.label;
    Object.assign(context, {
      [`tradecraft.${k}.c`]: _loc("TERIOCK.ROLL_CONTEXT.MOD.c", { name }),
      [`tradecraft.${k}.fluent`]: _loc("TERIOCK.ROLL_CONTEXT.MOD.fluent", { name }),
      [`tradecraft.${k}.proficient`]: _loc("TERIOCK.ROLL_CONTEXT.MOD.proficient", { name }),
      [`tradecraft.${k}.score`]: _loc("TERIOCK.ROLL_CONTEXT.MOD.score", { name }),
    });
  });
  Object.entries(TERIOCK.CONFIG.hack).forEach(([k, v]) => {
    Object.assign(context, { [`hacks.${k}`]: _loc("TERIOCK.ROLL_CONTEXT.ACTOR.hack", { part: v.part }) });
  });
  Object.entries({ archetype: "archetype", class: "rank", specialization: "rank" }).forEach(([type, key]) => {
    Object.entries(game.teriock.identifiers.getNames(type, { permission: "LIMITED" })).forEach(([k, name]) => {
      Object.assign(context, { [`ranks.${type}.${k}`]: _loc(`TERIOCK.ROLL_CONTEXT.ACTOR.${key}`, { name }) });
    });
  });
  Object.values(TERIOCK.CONFIG.actor.movement).forEach(v => {
    Object.assign(context, {
      [`speed.${v.slug}`]: _loc("TERIOCK.ROLL_CONTEXT.ACTOR.speedAdjustment", { type: v.label }),
    });
  });
  Object.values(TERIOCK.CONFIG.currency).forEach(v => {
    Object.assign(context, {
      [`money.currency.${v.code}`]: _loc("TERIOCK.ROLL_CONTEXT.ACTOR.currency", { name: v.label }),
    });
  });
  Object.entries(game.teriock.identifiers.getNames("species", { permission: "LIMITED" })).forEach(([k, name]) => {
    Object.assign(context, { [`species.${k}`]: _loc("TERIOCK.ROLL_CONTEXT.ACTOR.species", { name }) });
  });
  Object.entries(TERIOCK.CONFIG.actor.senses).forEach(([k, v]) => {
    Object.assign(context, { [`sense.${k}`]: _loc("TERIOCK.ACTOR.NamedSenseRange", { name: v.label }) });
  });
  Object.entries(categorySuggestions("terrain")).forEach(([k, name]) => {
    Object.assign(context, { [`terrain.${k}`]: _loc("TERIOCK.ROLL_CONTEXT.ACTOR.terrain", { name }) });
  });
  Object.entries(TERIOCK.STATUSES.conditions).forEach(([k, v]) => {
    Object.assign(context, { [`condition.${k}`]: v.name });
  });
  Hooks.callAll("teriock.buildActorRollContext", context);
  return context;
}
