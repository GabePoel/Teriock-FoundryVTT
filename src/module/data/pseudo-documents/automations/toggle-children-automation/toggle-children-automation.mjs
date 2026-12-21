import { BaseRoll } from "../../../../dice/rolls/_module.mjs";
import {
  getEnsureChildrenOperations,
  getEnsureNoChildrenOperations,
  mergeMetadata,
} from "../../../../utils/_module.mjs";
import { ExtendedSetField, IdentifierField } from "../../../fields/_module.mjs";
import { qualifierField } from "../../../fields/tools/builders.mjs";
import { BaseAutomation } from "../abstract/_module.mjs";

export default class ToggleChildrenAutomation extends BaseAutomation {
  /** @inheritDoc */
  static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.AUTOMATION.TYPES.toggleChildren"];

  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, { tags: { species: true }, type: "toggleChildren" });

  /** @inheritDoc */
  static defineSchema() {
    return Object.assign(super.defineSchema(), {
      add: new ExtendedSetField(
        new IdentifierField({ types: teriock.data.systems.items.SpeciesSystem.metadata.childTypes }),
      ),
      qualifier: qualifierField(),
      remove: new ExtendedSetField(
        new IdentifierField({ types: teriock.data.systems.items.SpeciesSystem.metadata.childTypes }),
      ),
    });
  }

  /** @inheritDoc */
  get _formPaths() {
    return ["add", "remove", "qualifier"];
  }

  /** @inheritDoc */
  async _onUpdateDocument() {
    await super._onUpdateDocument();
    if (!this.active || !this.getNearestDocument()) { return; }
    if (!BaseRoll.qualify(this.qualifier, () => this.getRollData())) { return; }
    const document = this.getNearestDocument();
    await foundry.documents.modifyBatch([
      ...(await getEnsureChildrenOperations(document, Array.from(this.add))),
      ...(await getEnsureNoChildrenOperations(document, Array.from(this.remove))),
    ]);
  }
}
