import { mergeMetadata, mixClasses } from "../../../../utils/_module.mjs";
import { expandSelectionSchema, localSelectionSchema } from "../../../fields/tools/builders.mjs";
import { SelectionPseudoDocumentMixin } from "../../mixins/_module.mjs";
import { BaseActivation } from "../abstract/_module.mjs";

const { fields } = foundry.data;

/**
 * @extends {BaseActivation}
 * @mixes SelectionPseudoDocument
 */
export default class UseDocumentsActivation extends mixClasses(BaseActivation, SelectionPseudoDocumentMixin) {
  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, {
    check: "actors",
    icon: TERIOCK.DISPLAY.icons.manifest.ui.document,
    reversible: false,
    type: "useDocuments",
  });

  /** @inheritDoc */
  static defineSchema() {
    return Object.assign(super.defineSchema(), expandSelectionSchema(), localSelectionSchema(), {
      options: new fields.ObjectField(),
    });
  }

  /** @inheritDoc */
  get _selectionTitle() {
    return this.label;
  }

  /** @inheritDoc */
  get selectedActors() {
    return game.actors.rollers;
  }

  /** @inheritDoc */
  _isSelectable(document) {
    return typeof document?.use === "function";
  }

  /** @inheritDoc */
  async _primaryAction() {
    const documents = await this.selectDocuments();
    if (!documents) { return; }
    for (const actor of this.actors) {
      await Promise.all(documents.map(d => d.use({ ...this.options, actor, event: this.event })));
    }
    return documents;
  }
}
