import { preLocalizeObject } from "../../helpers/localization.mjs";
import { icons, thumbnails } from "../display/_module.mjs";

export default {
  int: {
    abbreviation: "TERIOCK.ATTRIBUTE.int.abbreviation",
    icon: icons.manifest.attribute.int,
    identifier: "core:intelligence",
    img: thumbnails.manifest.attribute.intelligence,
    label: "TERIOCK.ATTRIBUTE.int.label",
  },
  mov: {
    abbreviation: "TERIOCK.ATTRIBUTE.mov.abbreviation",
    icon: icons.manifest.attribute.mov,
    identifier: "core:movement",
    img: thumbnails.manifest.attribute.movement,
    label: "TERIOCK.ATTRIBUTE.mov.label",
  },
  per: {
    abbreviation: "TERIOCK.ATTRIBUTE.per.abbreviation",
    command: "perceive",
    icon: icons.manifest.attribute.per,
    identifier: "core:perception",
    img: thumbnails.manifest.attribute.perception,
    label: "TERIOCK.ATTRIBUTE.per.label",
  },
  snk: {
    abbreviation: "TERIOCK.ATTRIBUTE.snk.abbreviation",
    command: "hide",
    icon: icons.manifest.attribute.snk,
    identifier: "core:sneak",
    img: thumbnails.manifest.attribute.sneak,
    label: "TERIOCK.ATTRIBUTE.snk.label",
  },
  str: {
    abbreviation: "TERIOCK.ATTRIBUTE.str.abbreviation",
    icon: icons.manifest.attribute.str,
    identifier: "core:strength",
    img: thumbnails.manifest.attribute.strength,
    label: "TERIOCK.ATTRIBUTE.str.label",
  },
  unp: {
    abbreviation: "TERIOCK.ATTRIBUTE.unp.abbreviation",
    icon: icons.manifest.attribute.unp,
    identifier: "core:presence",
    img: thumbnails.manifest.attribute.unusedPresence,
    label: "TERIOCK.ATTRIBUTE.unp.label",
    notImprovable: true,
  },
};

preLocalizeObject("CONFIG.attribute", {
  key: "abbreviation",
  keys: ["label", "abbreviation"],
  last: "unp",
  sort: true,
});
