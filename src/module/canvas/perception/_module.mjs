import * as detection from "./detection-modes/_module.mjs";
import BaseDetectionMode from "./detection-modes/base-detection-mode.mjs";
import * as vision from "./vision-modes/_module.mjs";

/**
 * @import { VisionMode } from "@client/canvas/perception/_module.mjs";
 */

/**
 * Detection modes
 *
 * @type {Record<string, BaseDetectionMode>}
 * @category Perception
 */
export const detectionModes = {
  /** Overwrite default basic sight */
  basicSight: new detection.BaseDetectionMode({
    angle: false,
    id: "basicSight",
    label: "TERIOCK.DETECTION.BasicSight",
    type: BaseDetectionMode.DETECTION_TYPES.MOVE,
  }),
  /** Blind fighting detection mode */
  blindFighting: new detection.BlindFightingDetectionMode({
    angle: false,
    id: "blindFighting",
    label: "TERIOCK.ACTOR.SENSES.blind",
    type: BaseDetectionMode.DETECTION_TYPES.MOVE,
  }),
  /** Dark vision detection mode */
  darkVision: new detection.BaseDetectionMode({
    angle: false,
    id: "darkVision",
    label: "TERIOCK.ACTOR.SENSES.dark",
    type: BaseDetectionMode.DETECTION_TYPES.SIGHT,
  }),
  /** Light perception detection mode */
  lightPerception: new detection.LightDetectionMode({
    angle: false,
    id: "lightPerception",
    label: "DETECTION.LightPerception",
    type: BaseDetectionMode.DETECTION_TYPES.SIGHT,
  }),
  /** Night vision detection mode */
  nightVision: new detection.BaseDetectionMode({
    angle: false,
    id: "nightVision",
    label: "TERIOCK.DETECTION.NightVision",
    type: BaseDetectionMode.DETECTION_TYPES.SIGHT,
    walls: false,
  }),
  /** Scent perception detection mode */
  scentPerception: new detection.ScentDetectionMode({
    angle: false,
    id: "scentPerception",
    label: "TERIOCK.DETECTION.ScentPerception",
    material: false,
    type: BaseDetectionMode.DETECTION_TYPES.OTHER,
  }),
  /** Ethereal detection mode */
  seeEthereal: new detection.EtherealDetectionMode({
    angle: false,
    ethereal: true,
    id: "seeEthereal",
    label: "TERIOCK.DETECTION.SeeEthereal",
    type: BaseDetectionMode.DETECTION_TYPES.SIGHT,
  }),
  /** Illusion revealing detection mode */
  seeIllusion: new detection.MetaphysicsDetectionMode({
    angle: false,
    ethereal: true,
    id: "seeIllusion",
    label: "TERIOCK.ACTOR.SENSES.illusion",
    level: "illusionLevel",
    outlineColor: TERIOCK.DISPLAY.colors.perception.illusion,
    type: BaseDetectionMode.DETECTION_TYPES.SIGHT,
  }),
  /** Invisible perception detection mode */
  seeInvisible: new detection.InvisibleDetectionMode({
    angle: false,
    id: "seeInvisible",
    label: "TERIOCK.ACTOR.SENSES.invisible",
    type: BaseDetectionMode.DETECTION_TYPES.SIGHT,
  }),
  /** Transformation revealing detection mode */
  seeTransformation: new detection.MetaphysicsDetectionMode({
    angle: false,
    ethereal: true,
    id: "seeTransformation",
    label: "TERIOCK.ACTOR.SENSES.transformation",
    level: "transformationLevel",
    outlineColor: TERIOCK.DISPLAY.colors.perception.transformation,
    type: BaseDetectionMode.DETECTION_TYPES.SIGHT,
  }),
  /** Sound perception detection mode */
  soundPerception: new detection.SoundDetectionMode({
    angle: false,
    id: "soundPerception",
    label: "TERIOCK.DETECTION.SoundPerception",
    material: false,
    type: BaseDetectionMode.DETECTION_TYPES.SOUND,
  }),
  /** Spectral (Ethereal lighting) detection mode */
  spectral: new detection.BaseDetectionMode({
    angle: true,
    ethereal: true,
    id: "spectral",
    label: "TERIOCK.DETECTION.Spectral",
    type: BaseDetectionMode.DETECTION_TYPES.SIGHT,
  }),
};

/**
 * Vision modes
 *
 * @type {Record<string, VisionMode>}
 * @category Perception
 */
export const visionModes = {
  /** Dead vision mode - everything turns intensely red */
  dead: vision.woundedVisionMode("dead", TERIOCK.DISPLAY.colors.perception.dead),
  /** Down vision mode - everything turns a pale red */
  down: vision.woundedVisionMode("down", TERIOCK.DISPLAY.colors.perception.down),
  /** Ethereal vision mode */
  ethereal: vision.etherealVisionMode(),
  /** Invisible-Ethereal vision mode */
  invisibleEthereal: vision.invisibleEtherealVisionMode(),
};
