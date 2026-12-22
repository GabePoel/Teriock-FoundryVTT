import { terrainSchema } from "../../data/fields/tools/builders.mjs";
import { createElement } from "../../utils/_module.mjs";

const { LevelConfig } = foundry.applications.sheets;

/** @inheritDoc */
export default class TeriockLevelConfig extends LevelConfig {
  /**
   * @inheritDoc
   * @category Terrain
   */
  _replaceHTML(result, content, options) {
    const { terrainMode, terrains } = terrainSchema();
    const fieldset = createElement("fieldset", {
      childNodes: [
        createElement("legend", { textContent: _loc("TERIOCK.TERRAIN.Terrain") }),
        terrains.toFormGroup({ rootId: this.id }, {
          name: "flags.teriock.terrains",
          rootId: this.id,
          value: Array.from(this.document.terrains),
        }),
        terrainMode.toFormGroup({ rootId: this.id }, {
          name: "flags.teriock.terrainMode",
          rootId: this.id,
          value: this.document.terrainMode,
        }),
      ],
    });
    result.body?.querySelector(".form-group:has([name='visibility.levels'])")?.after(fieldset);
    super._replaceHTML(result, content, options);
  }
}
