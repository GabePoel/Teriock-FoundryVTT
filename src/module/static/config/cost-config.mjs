import { preLocalizeObject } from "../../helpers/localization.mjs";
import { icons } from "../display/_module.mjs";

export default {
  components: {
    keys: {
      material: "TERIOCK.COST.COMPONENTS.material",
      somatic: "TERIOCK.COST.COMPONENTS.somatic",
      verbal: "TERIOCK.COST.COMPONENTS.verbal",

      break: "TERIOCK.COST.COMPONENTS.break",
      hack: "TERIOCK.COST.COMPONENTS.hack",

      other: "TERIOCK.COST.COMPONENTS.other",
    },
  },
  tweaks: {
    adept: { icon: icons.manifest.form.special, label: "TERIOCK.COST.TWEAKS.adept", multiplier: -1, primary: "mp" },
    gifted: { icon: icons.manifest.form.gifted, label: "TERIOCK.COST.TWEAKS.gifted", multiplier: 1, primary: "mp" },
    inept: { icon: icons.manifest.form.flaw, label: "TERIOCK.COST.TWEAKS.inept", multiplier: 1, primary: "mp" },
  },
};

preLocalizeObject("CONFIG.cost.components.keys");
preLocalizeObject("CONFIG.cost.tweaks", { key: "label", sort: true });
