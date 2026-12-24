import { preLocalizeObject } from "../../helpers/localization.mjs";
import { icons } from "../display/_module.mjs";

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
      label: "TERIOCK.ABILITY.DELIVERY.armament",
      needsArmament: true,
    },
    armor: /** @type {Teriock.Config.DeliveryEntry} */ {
      allowPiercing: true,
      contact: true,
      identifier: "delivery:armor",
      label: "TERIOCK.ABILITY.DELIVERY.armor",
      needsArmament: true,
    },
    aura: /** @type {Teriock.Config.DeliveryEntry} */ {
      aoe: true,
      identifier: "delivery:aura",
      label: "TERIOCK.ABILITY.DELIVERY.aura",
      ranged: true,
      sizes: "radius",
      template: "circle",
    },
    bite: /** @type {Teriock.Config.DeliveryEntry} */ {
      allowPiercing: true,
      contact: true,
      identifier: "delivery:bite",
      label: "TERIOCK.ABILITY.DELIVERY.bite",
    },
    cone: /** @type {Teriock.Config.DeliveryEntry} */ {
      aoe: true,
      identifier: "delivery:cone",
      label: "TERIOCK.ABILITY.DELIVERY.cone",
      ranged: true,
      sizes: "length",
      template: "cone",
    },
    hand: /** @type {Teriock.Config.DeliveryEntry} */ {
      allowPiercing: true,
      contact: true,
      identifier: "delivery:hand",
      label: "TERIOCK.ABILITY.DELIVERY.hand",
    },
    magelore: /** @type {Teriock.Config.DeliveryEntry} */ {
      allowPiercing: true,
      contact: true,
      identifier: "delivery:magelore",
      label: "TERIOCK.ABILITY.DELIVERY.magelore",
      needsArmament: true,
    },
    missile: /** @type {Teriock.Config.DeliveryEntry} */ {
      allowPiercing: true,
      identifier: "delivery:missile",
      label: "TERIOCK.ABILITY.DELIVERY.missile",
      ranged: true,
    },
    self: /** @type {Teriock.Config.DeliveryEntry} */ {
      identifier: "delivery:self",
      label: "TERIOCK.ABILITY.DELIVERY.self",
    },
    shield: /** @type {Teriock.Config.DeliveryEntry} */ {
      allowPiercing: true,
      contact: true,
      identifier: "delivery:shield",
      label: "TERIOCK.ABILITY.DELIVERY.shield",
      needsArmament: true,
    },
    sight: /** @type {Teriock.Config.DeliveryEntry} */ {
      identifier: "delivery:sight",
      label: "TERIOCK.ABILITY.DELIVERY.sight",
      ranged: true,
    },
    weapon: /** @type {Teriock.Config.DeliveryEntry} */ {
      allowPiercing: true,
      contact: true,
      identifier: "delivery:weapon",
      label: "TERIOCK.ABILITY.DELIVERY.weapon",
      needsArmament: true,
    },
  },
  deliveryPackage: {
    ball: "TERIOCK.ABILITY.DELIVERY_PACKAGE.ball",
    ray: "TERIOCK.ABILITY.DELIVERY_PACKAGE.ray",
    strike: "TERIOCK.ABILITY.DELIVERY_PACKAGE.strike",
    touch: "TERIOCK.ABILITY.DELIVERY_PACKAGE.touch",
  },
  deliveryParent: { item: "TERIOCK.ABILITY.DELIVERY_PARENT.item" },
  duration: {
    // no sort
    unit: {
      instant: "TERIOCK.DURATION.UNITS.instant",
      second: "TIME.Second.one",
      minute: "TIME.Minute.one",
      hour: "TIME.Hour.one",
      day: "TIME.Day.one",
      week: "TERIOCK.TIME.Week.one",
      month: "TERIOCK.TIME.Month.one",
      year: "TIME.Year.one",
      noLimit: "TERIOCK.UNIT.NoLimit",
      untilDawn: "TERIOCK.DURATION.UNITS.untilDawn",
    },
  },
  expansion: {
    cascade: /** @type {Teriock.Config.ExpansionEntry} */ {
      identifier: "expansion:cascade",
      label: "TERIOCK.ABILITY.EXPANSION.cascade",
      ranged: true,
    },
    detonate: /** @type {Teriock.Config.ExpansionEntry} */ {
      aoe: true,
      identifier: "expansion:detonate",
      label: "TERIOCK.ABILITY.EXPANSION.detonate",
      needsSaveAttribute: true,
      ranged: true,
      sizes: "radius",
    },
    fork: /** @type {Teriock.Config.ExpansionEntry} */ {
      identifier: "expansion:fork",
      label: "TERIOCK.ABILITY.EXPANSION.fork",
      ranged: true,
    },
    ripple: /** @type {Teriock.Config.ExpansionEntry} */ {
      aoe: true,
      identifier: "expansion:ripple",
      label: "TERIOCK.ABILITY.EXPANSION.ripple",
      needsSaveAttribute: true,
      ranged: true,
      sizes: "radius",
    },
  },
  interaction: {
    attack: /** @type {Teriock.Config.InteractionEntry} */ {
      die: "d20",
      identifier: "interaction:attack",
      label: "TERIOCK.ABILITY.INTERACTION.attack",
      results: { alt: "miss", altCrit: "critMiss", base: "hit", baseCrit: "critHit" },
    },
    block: /** @type {Teriock.Config.InteractionEntry} */ {
      base: "10 + @av + @bv",
      die: "",
      identifier: "interaction:block",
      label: "TERIOCK.ABILITY.INTERACTION.block",
      results: { alt: "fail", base: "success" },
    },
    feat: /** @type {Teriock.Config.InteractionEntry} */ {
      base: "10",
      die: "",
      identifier: "interaction:feat",
      label: "TERIOCK.ABILITY.INTERACTION.feat",
      results: { alt: "save", altCrit: "critSave", base: "fail", baseCrit: "critFail" },
    },
    manifest: /** @type {Teriock.Config.InteractionEntry} */ {
      die: "",
      identifier: "interaction:manifest",
      label: "TERIOCK.ABILITY.INTERACTION.manifest",
      results: { alt: "fail", base: "success" },
    },
  },
  // no sort
  maneuver: {
    active: /** @type {Teriock.Config.ManeuverEntry} */ {
      executionTimes: {
        a0: { icon: icons.manifest.executionTime.a0, label: "TERIOCK.ABILITY.EXECUTION_TIME.a0", slug: "a0" },
        a1: {
          actions: 1,
          icon: icons.manifest.executionTime.a1,
          label: "TERIOCK.ABILITY.EXECUTION_TIME.a1",
          slug: "a1",
        },
        a2: {
          actions: 2,
          icon: icons.manifest.executionTime.a2,
          label: "TERIOCK.ABILITY.EXECUTION_TIME.a2",
          slug: "a2",
        },
        a3: {
          actions: 3,
          icon: icons.manifest.executionTime.a3,
          label: "TERIOCK.ABILITY.EXECUTION_TIME.a3",
          slug: "a3",
        },
      },
      identifier: "maneuver:active",
      label: "TERIOCK.ABILITY.MANEUVER.active",
    },
    reactive: /** @type {Teriock.Config.ManeuverEntry} */ {
      executionTimes: {
        r0: { icon: icons.manifest.executionTime.r0, label: "TERIOCK.ABILITY.EXECUTION_TIME.r0", slug: "r0" },
        r1: {
          icon: icons.manifest.executionTime.r1,
          label: "TERIOCK.ABILITY.EXECUTION_TIME.r1",
          reactions: 1,
          slug: "r1",
        },
      },
      identifier: "maneuver:reactive",
      label: "TERIOCK.ABILITY.MANEUVER.reactive",
    },
    passive: /** @type {Teriock.Config.ManeuverEntry} */ {
      executionTimes: {
        passive: { icon: icons.manifest.maneuver.passive, label: "TERIOCK.ABILITY.MANEUVER.passive", slug: "passive" },
      },
      identifier: "maneuver:passive",
      label: "TERIOCK.ABILITY.MANEUVER.passive",
    },
    slow: /** @type {Teriock.Config.ManeuverEntry} */ {
      executionTimes: {
        longRest: {
          icon: icons.manifest.execution.longRest,
          label: "TERIOCK.ABILITY.EXECUTION_TIME.longRest",
          slug: "long-rest",
        },
        shortRest: {
          icon: icons.manifest.execution.shortRest,
          label: "TERIOCK.ABILITY.EXECUTION_TIME.shortRest",
          slug: "short-rest",
        },

        custom: {
          icon: icons.manifest.executionTime.custom,
          label: "TERIOCK.ABILITY.EXECUTION_TIME.custom",
          slug: "custom",
        },
      },
      identifier: "maneuver:slow",
      label: "TERIOCK.ABILITY.MANEUVER.slow",
    },
  },
  provisions: {
    basic: "TERIOCK.ABILITY.PROVISIONS.basic",
    elderSorcery: "TERIOCK.ABILITY.PROVISIONS.elderSorcery",
    guildmaster: "TERIOCK.ABILITY.PROVISIONS.guildmaster",
    heightenable: "TERIOCK.ABILITY.PROVISIONS.heightenable",
    invoked: "TERIOCK.ABILITY.PROVISIONS.invoked",
    ritual: "TERIOCK.ABILITY.PROVISIONS.ritual",
    rotator: "TERIOCK.ABILITY.PROVISIONS.rotator",
    skill: "TERIOCK.ABILITY.PROVISIONS.skill",
    spell: "TERIOCK.ABILITY.PROVISIONS.spell",
    standard: "TERIOCK.ABILITY.PROVISIONS.standard",
    sustained: "TERIOCK.ABILITY.PROVISIONS.sustained",
  },
  targetParent: { ability: "TERIOCK.ABILITY.TARGET_PARENT.ability", item: "TERIOCK.ABILITY.TARGET_PARENT.item" },
  targets: /** @enum {Teriock.Config.TargetEntry} */ {
    ability: { label: "TERIOCK.ABILITY.TARGETS.ability" },
    area: { label: "TERIOCK.ABILITY.TARGETS.area" },
    arm: { label: "TERIOCK.ABILITY.TARGETS.arm", targetsActor: true },
    armament: { label: "TERIOCK.ABILITY.TARGETS.armament", targetsArmament: true },
    armor: { label: "TERIOCK.ABILITY.TARGETS.armor", targetsArmament: true },
    attack: { label: "TERIOCK.ABILITY.TARGETS.attack" },
    creature: { label: "TERIOCK.ABILITY.TARGETS.creature", targetsActor: true },
    leg: { label: "TERIOCK.ABILITY.TARGETS.leg", targetsActor: true },
    self: { label: "TERIOCK.ABILITY.TARGETS.self", targetsActor: true },
    ship: { label: "TERIOCK.ABILITY.TARGETS.ship" },
    skill: { label: "TERIOCK.ABILITY.TARGETS.skill" },
    spell: { label: "TERIOCK.ABILITY.TARGETS.spell" },
    vitals: { label: "TERIOCK.ABILITY.TARGETS.vitals", targetsActor: true },
    weapon: { label: "TERIOCK.ABILITY.TARGETS.weapon", targetsArmament: true },

    other: { label: "TERIOCK.ABILITY.TARGETS.other" },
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
