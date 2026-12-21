import { preLocalizeObject } from "../../helpers/localization.mjs";
import { icons } from "../display/_module.mjs";

/** @enum {Teriock.Config.HackEntry} */
export default {
  arm: {
    icon: icons.manifest.hack.arm,
    label: "TERIOCK.HACK.Apply",
    labelData: { part: "TERIOCK.HACK.PARTS.arm" },
    max: 2,
    part: "TERIOCK.HACK.PARTS.arm",
    remove: "TERIOCK.HACK.Remove",
    removeData: { part: "TERIOCK.HACK.PARTS.arm" },
    statuses: ["arm-hack-1", "arm-hack-2"],
  },
  leg: {
    icon: icons.manifest.hack.leg,
    label: "TERIOCK.HACK.Apply",
    labelData: { part: "TERIOCK.HACK.PARTS.leg" },
    max: 2,
    part: "TERIOCK.HACK.PARTS.leg",
    remove: "TERIOCK.HACK.Remove",
    removeData: { part: "TERIOCK.HACK.PARTS.leg" },
    statuses: ["leg-hack-1", "leg-hack-2"],
  },

  body: {
    icon: icons.manifest.hack.body,
    label: "TERIOCK.HACK.Apply",
    labelData: { part: "TERIOCK.HACK.PARTS.body" },
    max: 1,
    part: "TERIOCK.HACK.PARTS.body",
    remove: "TERIOCK.HACK.Remove",
    removeData: { part: "TERIOCK.HACK.PARTS.body" },
    statuses: ["body-hack"],
  },

  ear: {
    icon: icons.manifest.hack.ear,
    label: "TERIOCK.HACK.Apply",
    labelData: { part: "TERIOCK.HACK.PARTS.ear" },
    max: 1,
    part: "TERIOCK.HACK.PARTS.ear",
    remove: "TERIOCK.HACK.Remove",
    removeData: { part: "TERIOCK.HACK.PARTS.ear" },
    statuses: ["ear-hack"],
  },
  eye: {
    icon: icons.manifest.hack.eye,
    label: "TERIOCK.HACK.Apply",
    labelData: { part: "TERIOCK.HACK.PARTS.eye" },
    max: 1,
    part: "TERIOCK.HACK.PARTS.eye",
    remove: "TERIOCK.HACK.Remove",
    removeData: { part: "TERIOCK.HACK.PARTS.eye" },
    statuses: ["eye-hack"],
  },
  mouth: {
    icon: icons.manifest.hack.mouth,
    label: "TERIOCK.HACK.Apply",
    labelData: { part: "TERIOCK.HACK.PARTS.mouth" },
    max: 1,
    part: "TERIOCK.HACK.PARTS.mouth",
    remove: "TERIOCK.HACK.Remove",
    removeData: { part: "TERIOCK.HACK.PARTS.mouth" },
    statuses: ["mouth-hack"],
  },
  nose: {
    icon: icons.manifest.hack.nose,
    label: "TERIOCK.HACK.Apply",
    labelData: { part: "TERIOCK.HACK.PARTS.nose" },
    max: 1,
    part: "TERIOCK.HACK.PARTS.nose",
    remove: "TERIOCK.HACK.Remove",
    removeData: { part: "TERIOCK.HACK.PARTS.nose" },
    statuses: ["nose-hack"],
  },
};

preLocalizeObject("CONFIG.hack", { keys: ["label", "part", "remove"] });
