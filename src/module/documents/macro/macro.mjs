import { mixClasses } from "../../utils/_module.mjs";
import { BaseDocumentMixin } from "../mixins/_module.mjs";

const { Macro } = foundry.documents;

/**
 * The Teriock Macro implementation.
 * @extends {Macro}
 * @mixes BaseDocument
 * @implements {Teriock.Functionality.Usable}
 */
export default class TeriockMacro extends mixClasses(Macro, BaseDocumentMixin) {
  /** @inheritDoc */
  async _preUpdate(changes, options, user) {
    const yes = await super._preUpdate(changes, options, user);
    if (yes === false) { return false; }

    if (!foundry.utils.hasProperty(changes, "command") || changes.command === this._source.command) { return; }
    for (const key of ["macroDocumentUuid", "macroHash"]) {
      if (this.getFlag("teriock", key) && !foundry.utils.hasProperty(changes, `flags.teriock.${key}`)) {
        foundry.utils.setProperty(changes, `flags.teriock.${key}`, _del);
      }
    }
  }

  /** @inheritDoc */
  async use(options = {}) {
    await this.execute(options);
  }
}
