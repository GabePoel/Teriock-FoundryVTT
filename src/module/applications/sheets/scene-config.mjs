import { terrainSchema } from "../../data/fields/tools/builders.mjs";
import { createElement } from "../../utils/_module.mjs";

const { SceneConfig } = foundry.applications.sheets;

/** @inheritDoc */
export default class TeriockSceneConfig extends SceneConfig {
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
    result.environment?.prepend(fieldset);
    super._replaceHTML(result, content, options);
  }
}
