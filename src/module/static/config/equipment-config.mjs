import { preLocalizeObject } from "../../helpers/localization.mjs";
import { wikiIndexToConfig } from "../../utils/_module.mjs";

export default {
  classifications: wikiIndexToConfig("classification", "TERIOCK.TERMS.Classifications"),
  unidentifiedProperties: ["cumbersome", "destroyed", "glowing", "master-crafted", "morganti", "shattered", "small"],
};

preLocalizeObject("CONFIG.equipment.classifications", { key: "label" });
