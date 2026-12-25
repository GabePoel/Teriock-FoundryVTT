import { preLocalizeObject } from "../../helpers/localization.mjs";
import { COMPETENCE_LEVELS, SPEED_ADJUSTMENTS } from "../constants.mjs";
import { icons } from "../display/_module.mjs";

export default {
  defaults: {
    ac: 10,
    f: 1,
    initiative: { base: "@mov.score", competence: COMPETENCE_LEVELS.PROFICIENT },
    maxCurses: 3,
    maxPresence: 1,
    p: 0,
    size: 3,
  },
  movement: {
    climb: /** @type {Teriock.Config.MovementEntry} */ {
      icon: icons.manifest.movement.climb,
      initial: SPEED_ADJUSTMENTS.QUARTER,
      label: "TOKEN.MOVEMENT.ACTIONS.climb.label",
      movementAction: "climb",
      slug: "climb",
    },
    crawl: /** @type {Teriock.Config.MovementEntry} */ {
      icon: icons.manifest.movement.crawl,
      initial: SPEED_ADJUSTMENTS.QUARTER,
      label: "TOKEN.MOVEMENT.ACTIONS.crawl.label",
      movementAction: "crawl",
      slug: "crawl",
    },
    difficultTerrain: /** @type {Teriock.Config.MovementEntry} */ {
      icon: icons.manifest.movement.difficultTerrain,
      initial: SPEED_ADJUSTMENTS.HALF,
      label: "TERIOCK.ACTOR.MOVEMENT.difficultTerrain",
      slug: "difficult-terrain",
    },
    dig: /** @type {Teriock.Config.MovementEntry} */ {
      icon: icons.manifest.movement.dig,
      initial: SPEED_ADJUSTMENTS.NONE,
      label: "TOKEN.MOVEMENT.ACTIONS.burrow.label",
      movementAction: "burrow",
      slug: "dig",
    },
    dive: /** @type {Teriock.Config.MovementEntry} */ {
      direction: "vertical",
      icon: icons.manifest.movement.dive,
      initial: SPEED_ADJUSTMENTS.QUARTER,
      label: "TERIOCK.ACTOR.MOVEMENT.dive",
      movementAction: "swim",
      slug: "dive",
    },
    fly: /** @type {Teriock.Config.MovementEntry} */ {
      icon: icons.manifest.movement.fly,
      initial: SPEED_ADJUSTMENTS.NONE,
      label: "TOKEN.MOVEMENT.ACTIONS.fly.label",
      movementAction: "fly",
      slug: "fly",
    },
    hidden: /** @type {Teriock.Config.MovementEntry} */ {
      icon: icons.manifest.movement.hidden,
      initial: SPEED_ADJUSTMENTS.QUARTER,
      label: "TERIOCK.ACTOR.MOVEMENT.hidden",
      slug: "hidden",
      status: "hidden",
    },
    leapHorizontal: /** @type {Teriock.Config.MovementEntry} */ {
      direction: "horizontal",
      icon: icons.manifest.movement.leapHorizontal,
      initial: SPEED_ADJUSTMENTS.QUARTER,
      label: "TERIOCK.ACTOR.MOVEMENT.leapHorizontal",
      movementAction: "jump",
      slug: "leap-horizontal",
    },
    leapVertical: /** @type {Teriock.Config.MovementEntry} */ {
      direction: "vertical",
      icon: icons.manifest.movement.leapVertical,
      initial: SPEED_ADJUSTMENTS.NONE,
      label: "TERIOCK.ACTOR.MOVEMENT.leapVertical",
      movementAction: "jump",
      slug: "leap-vertical",
    },
    swim: /** @type {Teriock.Config.MovementEntry} */ {
      direction: "horizontal",
      icon: icons.manifest.movement.swim,
      initial: SPEED_ADJUSTMENTS.HALF,
      label: "TOKEN.MOVEMENT.ACTIONS.swim.label",
      movementAction: "swim",
      slug: "swim",
    },
    walk: /** @type {Teriock.Config.MovementEntry} */ {
      icon: icons.manifest.movement.walk,
      initial: SPEED_ADJUSTMENTS.NORMAL,
      label: "TOKEN.MOVEMENT.ACTIONS.walk.label",
      movementAction: "walk",
      slug: "walk",
    },
  },
  scalingBases: { br: "TERIOCK.ACTOR.FIELDS.scaling.br.label", lvl: "TERIOCK.ACTOR.FIELDS.scaling.lvl.label" },
  /** @category Perception */
  senses: {
    blind: /** @type {Teriock.Config.SenseEntry} */ {
      detectionModes: ["blindFighting"],
      grantsSight: false,
      icon: icons.manifest.sense.blind,
      label: "TERIOCK.ACTOR.SENSES.blind",
    },
    dark: /** @type {Teriock.Config.SenseEntry} */ {
      detectionModes: ["darkVision"],
      grantsSight: true,
      icon: icons.manifest.sense.dark,
      label: "TERIOCK.ACTOR.SENSES.dark",
      visionMode: "darkvision",
    },
    ethereal: /** @type {Teriock.Config.SenseEntry} */ {
      detectionModes: ["seeEthereal"],
      grantsSight: false,
      icon: icons.manifest.sense.ethereal,
      label: "TERIOCK.ACTOR.SENSES.ethereal",
    },
    hearing: /** @type {Teriock.Config.SenseEntry} */ {
      detectionModes: ["soundPerception"],
      grantsSight: false,
      icon: icons.manifest.sense.hearing,
      label: "TERIOCK.ACTOR.SENSES.hearing",
    },
    illusion: /** @type {Teriock.Config.SenseEntry} */ {
      detectionModes: ["seeIllusion"],
      grantsSight: false,
      icon: icons.manifest.sense.illusion,
      label: "TERIOCK.ACTOR.SENSES.illusion",
    },
    invisible: /** @type {Teriock.Config.SenseEntry} */ {
      detectionModes: ["seeInvisible"],
      grantsSight: false,
      icon: icons.manifest.sense.invisible,
      label: "TERIOCK.ACTOR.SENSES.invisible",
    },
    sight: /** @type {Teriock.Config.SenseEntry} */ {
      grantsSight: false,
      icon: icons.manifest.sense.sight,
      label: "TERIOCK.ACTOR.SENSES.sight",
    },
    smell: /** @type {Teriock.Config.SenseEntry} */ {
      detectionModes: ["scentPerception"],
      grantsSight: false,
      icon: icons.manifest.sense.smell,
      label: "TERIOCK.ACTOR.SENSES.smell",
    },
    transformation: /** @type {Teriock.Config.SenseEntry} */ {
      detectionModes: ["seeTransformation"],
      grantsSight: false,
      icon: icons.manifest.sense.transformation,
      label: "TERIOCK.ACTOR.SENSES.transformation",
    },
    truth: /** @type {Teriock.Config.SenseEntry} */ {
      detectionModes: ["seeInvisible", "seeIllusion", "seeTransformation"],
      grantsSight: false,
      icon: icons.manifest.sense.truth,
      label: "TERIOCK.ACTOR.SENSES.truth",
    },
  },
  sizes: /** @type {Teriock.Config.SizeEntry[]} */ [
    { label: "TERIOCK.ACTOR.SIZES.tiny", length: 0.5, max: 0.5, reach: 5, slug: "tiny" },
    { label: "TERIOCK.ACTOR.SIZES.small", length: 1, max: 2, reach: 5, slug: "small" },
    { label: "TERIOCK.ACTOR.SIZES.medium", length: 1, max: 4, reach: 5, slug: "medium" },
    { label: "TERIOCK.ACTOR.SIZES.large", length: 2, max: 9, reach: 10, slug: "large" },
    { label: "TERIOCK.ACTOR.SIZES.huge", length: 3, max: 14, reach: 15, slug: "huge" },
    { label: "TERIOCK.ACTOR.SIZES.massive", length: 4, max: 19, reach: 20, slug: "massive" },
    { label: "TERIOCK.ACTOR.SIZES.gargantuan", length: 5, max: 24, reach: 25, slug: "gargantuan" },
    { label: "TERIOCK.ACTOR.SIZES.colossal", length: 6, max: Infinity, reach: 30, slug: "colossal" },
  ],
  // no sort
  speedAdjustments: {
    [SPEED_ADJUSTMENTS.NONE]: { label: "COMMON.None", multiplier: 0 },
    [SPEED_ADJUSTMENTS.QUARTER]: { label: "TERIOCK.ACTOR.SPEED_ADJUSTMENTS.1", multiplier: 0.25 },
    [SPEED_ADJUSTMENTS.HALF]: { label: "TERIOCK.ACTOR.SPEED_ADJUSTMENTS.2", multiplier: 0.5 },
    [SPEED_ADJUSTMENTS.NORMAL]: { label: "TERIOCK.ACTOR.SPEED_ADJUSTMENTS.3", multiplier: 1 },
    [SPEED_ADJUSTMENTS.DOUBLE]: { label: "TERIOCK.ACTOR.SPEED_ADJUSTMENTS.4", multiplier: 2 },
  },
};

preLocalizeObject("CONFIG.actor.movement", { key: "label" });
preLocalizeObject("CONFIG.actor.scalingBases");
preLocalizeObject("CONFIG.actor.senses", { key: "label", sort: true });
preLocalizeObject("CONFIG.actor.sizes", { keys: ["label"] });
preLocalizeObject("CONFIG.actor.speedAdjustments", { key: "label", sort: true });
