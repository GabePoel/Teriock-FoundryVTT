import { default as wiki } from "../../../json/wiki-index.json" with { type: "json" };
import { preLocalizeObject } from "../../helpers/localization.mjs";
import { WIKI_URL } from "../constants.mjs";

export default {
  licenses: {
    "fw-larp": {
      label: "TERIOCK.LICENSE.fw-larp.label",
      name: "TERIOCK.LICENSE.fw-larp.name",
      url: `${WIKI_URL}/Template:fw-larp`,
    },
    "roekron-content-chris": {
      label: "TERIOCK.LICENSE.roekron-content-chris.label",
      name: "TERIOCK.LICENSE.roekron-content-chris.name",
      url: `${WIKI_URL}/Template:roekron-content-chris`,
    },
    "teriock-content-chris": {
      label: "TERIOCK.LICENSE.teriock-content-chris.label",
      name: "TERIOCK.LICENSE.teriock-content-chris.name",
      url: `${WIKI_URL}/Template:teriock-content-chris`,
    },
    "teriock-content-gabriel": {
      label: "TERIOCK.LICENSE.teriock-content-gabriel.label",
      name: "TERIOCK.LICENSE.teriock-content-gabriel.name",
      url: `${WIKI_URL}/Template:teriock-content-gabriel`,
    },
    "teriock-content-tony": {
      label: "TERIOCK.LICENSE.teriock-content-tony.label",
      name: "TERIOCK.LICENSE.teriock-content-tony.name",
      url: `${WIKI_URL}/Template:teriock-content-tony`,
    },
    "teriock-larp": {
      label: "TERIOCK.LICENSE.teriock-larp.label",
      name: "TERIOCK.LICENSE.teriock-larp.name",
      url: `${WIKI_URL}/Template:teriock-larp`,
    },
    "teriock-tabletop": {
      label: "TERIOCK.LICENSE.teriock-tabletop.label",
      name: "TERIOCK.LICENSE.teriock-tabletop.name",
      url: `${WIKI_URL}/Template:teriock-tabletop`,
    },
  },
  wiki,
};

preLocalizeObject("CONFIG.reference.licenses", { keys: ["label", "name"] });
