import { preLocalizeObject } from "../../helpers/localization.mjs";
import { icons, thumbnails } from "../display/_module.mjs";

export default {
  /** @enum {Teriock.Config.HarmSubtypeEntry} */
  subtypes: {
    damage: {
      effectType: "damaging",
      icon: icons.manifest.command.damage,
      img: thumbnails.manifest.document.damage,
      label: "TERIOCK.HARM.SUBTYPES.damage",
    },
    drain: {
      effectType: "draining",
      icon: icons.manifest.command.drain,
      img: thumbnails.manifest.document.drain,
      label: "TERIOCK.HARM.SUBTYPES.drain",
    },
  },
};

preLocalizeObject("CONFIG.harm.subtypes", { keys: ["label"], sort: true });
