import { preLocalizeObject } from "../../helpers/localization.mjs";

/** @category Terrain */
const terrainConfig = {
  /** @enum {Teriock.Config.TerrainModeEntry} */
  modes: {
    add: { label: "EFFECT.CHANGES.TYPES.add" },
    override: { label: "EFFECT.CHANGES.TYPES.override" },
    subtract: { label: "EFFECT.CHANGES.TYPES.subtract" },
  },
};

export default terrainConfig;

preLocalizeObject("CONFIG.terrain.modes", { keys: ["label"] });
