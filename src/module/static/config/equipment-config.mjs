import { preLocalizeObject } from "../../helpers/localization.mjs";
import { wikiIndexToConfig } from "../../utils/_module.mjs";

export default {
  classifications: wikiIndexToConfig("classification", "TERIOCK.ARMAMENT.CLASSIFICATIONS"),
  unidentifiedProperties: ["cumbersome", "destroyed", "glowing", "master-crafted", "morganti", "shattered", "small"],
};

preLocalizeObject("CONFIG.equipment.classifications", { key: "label" });
