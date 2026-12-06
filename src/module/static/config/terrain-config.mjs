import { preLocalizeObject } from "../../helpers/localization.mjs";
import { wikiIndexToConfig } from "../../utils/_module.mjs";

/** @category Terrain */
const terrainConfig = {
  /** @enum {Teriock.Config.TerrainModeEntry} */
  modes: {
    add: { label: "EFFECT.CHANGES.TYPES.add" },
    override: { label: "EFFECT.CHANGES.TYPES.override" },
    subtract: { label: "EFFECT.CHANGES.TYPES.subtract" },
  },
  /** @type {Record<Slug, string>} */
  movementActions: { aquatic: "swim", sky: "fly" },
  terrains: wikiIndexToConfig("terrain", "TERIOCK.TERMS.Terrains"),
};

export default terrainConfig;

preLocalizeObject("CONFIG.terrain.modes", { keys: ["label"] });
preLocalizeObject("CONFIG.terrain.terrains", { key: "label" });
