import { preLocalizeObject } from "../../helpers/localization.mjs";

export default {
  attributeChange: {
    priority: 20,
    get phase() {
      return TERIOCK.CONFIG.change.defaultPhase;
    },
  },
  delivery: {
    armament: /** @type {Teriock.Config.DeliveryEntry} */ {
      allowPiercing: true,
      contact: true,
      identifier: "delivery:armament",
      label: "TERIOCK.TERMS.Delivery.armament",
      needsArmament: true,
    },
    armor: /** @type {Teriock.Config.DeliveryEntry} */ {
      allowPiercing: true,
      contact: true,
      identifier: "delivery:armor",
      label: "TERIOCK.TERMS.Delivery.armor",
      needsArmament: true,
    },
    aura: /** @type {Teriock.Config.DeliveryEntry} */ {
      aoe: true,
      identifier: "delivery:aura",
      label: "TERIOCK.TERMS.Delivery.aura",
      ranged: true,
      sizes: "radius",
      template: "circle",
    },
    bite: /** @type {Teriock.Config.DeliveryEntry} */ {
      allowPiercing: true,
      contact: true,
      identifier: "delivery:bite",
      label: "TERIOCK.TERMS.Delivery.bite",
    },
    cone: /** @type {Teriock.Config.DeliveryEntry} */ {
      aoe: true,
      identifier: "delivery:cone",
      label: "TERIOCK.TERMS.Delivery.cone",
      ranged: true,
      sizes: "length",
      template: "cone",
    },
    hand: /** @type {Teriock.Config.DeliveryEntry} */ {
      allowPiercing: true,
      contact: true,
      identifier: "delivery:hand",
      label: "TERIOCK.TERMS.Delivery.hand",
    },
    magelore: /** @type {Teriock.Config.DeliveryEntry} */ {
      allowPiercing: true,
      contact: true,
      identifier: "delivery:magelore",
      label: "TERIOCK.TERMS.Delivery.magelore",
      needsArmament: true,
    },
    missile: /** @type {Teriock.Config.DeliveryEntry} */ {
      allowPiercing: true,
      identifier: "delivery:missile",
      label: "TERIOCK.TERMS.Delivery.missile",
      ranged: true,
    },
    self: /** @type {Teriock.Config.DeliveryEntry} */ {
      identifier: "delivery:self",
      label: "TERIOCK.TERMS.Delivery.self",
    },
    shield: /** @type {Teriock.Config.DeliveryEntry} */ {
      allowPiercing: true,
      contact: true,
      identifier: "delivery:shield",
      label: "TERIOCK.TERMS.Delivery.shield",
      needsArmament: true,
    },
    sight: /** @type {Teriock.Config.DeliveryEntry} */ {
      identifier: "delivery:sight",
      label: "TERIOCK.TERMS.Delivery.sight",
      ranged: true,
    },
    weapon: /** @type {Teriock.Config.DeliveryEntry} */ {
      allowPiercing: true,
      contact: true,
      identifier: "delivery:weapon",
      label: "TERIOCK.TERMS.Delivery.weapon",
      needsArmament: true,
    },
  },
  deliveryPackage: {
    ball: "TERIOCK.TERMS.DeliveryPackage.ball",
    ray: "TERIOCK.TERMS.DeliveryPackage.ray",
    ritual: "TERIOCK.TERMS.DeliveryPackage.ritual",
    strike: "TERIOCK.TERMS.DeliveryPackage.strike",
    touch: "TERIOCK.TERMS.DeliveryPackage.touch",
  },
  deliveryParent: { item: "TERIOCK.TERMS.DeliveryParent.item" },
  duration: {
    // no sort
    unit: {
      instant: "TERIOCK.TERMS.Duration.unit.instant",
      second: "TERIOCK.TERMS.Duration.unit.second",
      minute: "TERIOCK.TERMS.Duration.unit.minute",
      hour: "TERIOCK.TERMS.Duration.unit.hour",
      day: "TERIOCK.TERMS.Duration.unit.day",
      week: "TERIOCK.TERMS.Duration.unit.week",
      month: "TERIOCK.TERMS.Duration.unit.month",
      year: "TERIOCK.TERMS.Duration.unit.year",
      noLimit: "TERIOCK.TERMS.Duration.unit.noLimit",
      untilDawn: "TERIOCK.TERMS.Duration.unit.untilDawn",
    },
  },
  expansion: {
    cascade: /** @type {Teriock.Config.ExpansionEntry} */ {
      identifier: "expansion:cascade",
      label: "TERIOCK.TERMS.Expansion.cascade",
      ranged: true,
    },
    detonate: /** @type {Teriock.Config.ExpansionEntry} */ {
      aoe: true,
      identifier: "expansion:detonate",
      label: "TERIOCK.TERMS.Expansion.detonate",
      needsSaveAttribute: true,
      ranged: true,
      sizes: "radius",
    },
    fork: /** @type {Teriock.Config.ExpansionEntry} */ {
      identifier: "expansion:fork",
      label: "TERIOCK.TERMS.Expansion.fork",
      ranged: true,
    },
    ripple: /** @type {Teriock.Config.ExpansionEntry} */ {
      aoe: true,
      identifier: "expansion:ripple",
      label: "TERIOCK.TERMS.Expansion.ripple",
      needsSaveAttribute: true,
      ranged: true,
      sizes: "radius",
    },
  },
  interaction: {
    attack: /** @type {Teriock.Config.InteractionEntry} */ {
      die: "d20",
      identifier: "interaction:attack",
      label: "TERIOCK.TERMS.Interaction.attack",
      results: { alt: "miss", altCrit: "critMiss", base: "hit", baseCrit: "critHit" },
    },
    block: /** @type {Teriock.Config.InteractionEntry} */ {
      base: "10 + @av + @bv",
      die: "",
      identifier: "interaction:block",
      label: "TERIOCK.TERMS.Interaction.block",
      results: { alt: "fail", base: "success" },
    },
    feat: /** @type {Teriock.Config.InteractionEntry} */ {
      base: "10",
      die: "",
      identifier: "interaction:feat",
      label: "TERIOCK.TERMS.Interaction.feat",
      results: { alt: "save", altCrit: "critSave", base: "fail", baseCrit: "critFail" },
    },
    manifest: /** @type {Teriock.Config.InteractionEntry} */ {
      die: "",
      identifier: "interaction:manifest",
      label: "TERIOCK.TERMS.Interaction.manifest",
      results: { alt: "fail", base: "success" },
    },
  },
  // no sort
  maneuver: {
    active: /** @type {Teriock.Config.ManeuverEntry} */ {
      executionTimes: {
        a0: { label: "TERIOCK.TERMS.ExecutionTime.active.0", slug: "a0" },
        a1: { actions: 1, label: "TERIOCK.TERMS.ExecutionTime.active.1", slug: "a1" },
        a2: { actions: 2, label: "TERIOCK.TERMS.ExecutionTime.active.2", slug: "a2" },
        a3: { actions: 3, label: "TERIOCK.TERMS.ExecutionTime.active.3", slug: "a3" },
      },
      identifier: "maneuver:active",
      label: "TERIOCK.TERMS.Maneuver.active",
    },
    reactive: /** @type {Teriock.Config.ManeuverEntry} */ {
      executionTimes: {
        r0: { label: "TERIOCK.TERMS.ExecutionTime.reactive.0", slug: "r0" },
        r1: { label: "TERIOCK.TERMS.ExecutionTime.reactive.1", reactions: 1, slug: "r1" },
      },
      identifier: "maneuver:reactive",
      label: "TERIOCK.TERMS.Maneuver.reactive",
    },
    passive: /** @type {Teriock.Config.ManeuverEntry} */ {
      executionTimes: { passive: { label: "TERIOCK.TERMS.Maneuver.passive", slug: "passive" } },
      identifier: "maneuver:passive",
      label: "TERIOCK.TERMS.Maneuver.passive",
    },
    slow: /** @type {Teriock.Config.ManeuverEntry} */ {
      executionTimes: {
        longRest: { label: "TERIOCK.TERMS.ExecutionTime.slow.longRest", slug: "long-rest" },
        shortRest: { label: "TERIOCK.TERMS.ExecutionTime.slow.shortRest", slug: "short-rest" },

        custom: { label: "TERIOCK.TERMS.ExecutionTime.slow.custom", slug: "custom" },
      },
      identifier: "maneuver:slow",
      label: "TERIOCK.TERMS.Maneuver.slow",
    },
  },
  provisions: {
    basic: "TERIOCK.SYSTEMS.Ability.PROVISIONS.basic",
    elderSorcery: "TERIOCK.SYSTEMS.Ability.PROVISIONS.elderSorcery",
    guildmaster: "TERIOCK.SYSTEMS.Ability.PROVISIONS.guildmaster",
    heightenable: "TERIOCK.SYSTEMS.Ability.PROVISIONS.heightenable",
    invoked: "TERIOCK.SYSTEMS.Ability.PROVISIONS.invoked",
    lore: "TERIOCK.SYSTEMS.Ability.PROVISIONS.lore",
    ritual: "TERIOCK.SYSTEMS.Ability.PROVISIONS.ritual",
    rotator: "TERIOCK.SYSTEMS.Ability.PROVISIONS.rotator",
    skill: "TERIOCK.SYSTEMS.Ability.PROVISIONS.skill",
    spell: "TERIOCK.SYSTEMS.Ability.PROVISIONS.spell",
    standard: "TERIOCK.SYSTEMS.Ability.PROVISIONS.standard",
    sustained: "TERIOCK.SYSTEMS.Ability.PROVISIONS.sustained",
  },
  targetParent: { ability: "TERIOCK.TERMS.TargetParent.ability", item: "TERIOCK.TERMS.TargetParent.item" },
  targets: /** @enum {Teriock.Config.TargetEntry} */ {
    ability: { label: "TERIOCK.TERMS.Targets.ability" },
    area: { label: "TERIOCK.TERMS.Targets.area" },
    arm: { label: "TERIOCK.TERMS.Targets.arm", targetsActor: true },
    armament: { label: "TERIOCK.TERMS.Targets.armament", targetsArmament: true },
    armor: { label: "TERIOCK.TERMS.Targets.armor", targetsArmament: true },
    attack: { label: "TERIOCK.TERMS.Targets.attack" },
    creature: { label: "TERIOCK.TERMS.Targets.creature", targetsActor: true },
    leg: { label: "TERIOCK.TERMS.Targets.leg", targetsActor: true },
    self: { label: "TERIOCK.TERMS.Targets.self", targetsActor: true },
    ship: { label: "TERIOCK.TERMS.Targets.ship" },
    skill: { label: "TERIOCK.TERMS.Targets.skill" },
    spell: { label: "TERIOCK.TERMS.Targets.spell" },
    vitals: { label: "TERIOCK.TERMS.Targets.vitals", targetsActor: true },
    weapon: { label: "TERIOCK.TERMS.Targets.weapon", targetsArmament: true },

    other: { label: "TERIOCK.TERMS.Targets.other" },
  },
};

preLocalizeObject("CONFIG.ability.delivery", { keys: ["label"], sort: true });
preLocalizeObject("CONFIG.ability.deliveryPackage", { sort: true });
preLocalizeObject("CONFIG.ability.deliveryParent", { sort: true });
preLocalizeObject("CONFIG.ability.duration.unit");
preLocalizeObject("CONFIG.ability.expansion", { keys: ["label"], sort: true });
preLocalizeObject("CONFIG.ability.featSaveImprovementAmount");
preLocalizeObject("CONFIG.ability.interaction", { keys: ["label"], sort: true });
preLocalizeObject("CONFIG.ability.maneuver", { keys: ["label"] });
preLocalizeObject("CONFIG.ability.maneuver.active.executionTimes", { keys: ["label"] });
preLocalizeObject("CONFIG.ability.maneuver.passive.executionTimes", { keys: ["label"] });
preLocalizeObject("CONFIG.ability.maneuver.reactive.executionTimes", { keys: ["label"] });
preLocalizeObject("CONFIG.ability.maneuver.slow.executionTimes", { keys: ["label"], last: "custom", sort: true });
preLocalizeObject("CONFIG.ability.provisions", { sort: true });
preLocalizeObject("CONFIG.ability.targetParent", { sort: true });
preLocalizeObject("CONFIG.ability.targets", { keys: ["label"], last: "other", sort: true });
