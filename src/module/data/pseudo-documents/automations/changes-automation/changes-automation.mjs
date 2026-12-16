import { TeriockTextEditor } from "../../../../applications/ux/_module.mjs";
import { TeriockActiveEffect } from "../../../../documents/_module.mjs";
import { mergeMetadata } from "../../../../utils/_module.mjs";
import { changeField } from "../../../fields/tools/builders.mjs";
import { BaseAutomation } from "../abstract/_module.mjs";

const { fields } = foundry.data;

export default class ChangesAutomation extends BaseAutomation {
  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, { tags: { changes: true, passive: true }, type: "changes" });

  /** @inheritDoc */
  static defineSchema() {
    return Object.assign(super.defineSchema(), { changes: new fields.ArrayField(changeField()) });
  }

  /** @inheritDoc */
  static migrateData(source, options) {
    for (const c of source.changes ?? []) {
      if (["Actor", "Item"].includes(c.target)) { c.target = c.target.toLowerCase(); }
      if (c.target === "actor" && c.key?.startsWith("token.")) {
        c.target = "token";
        c.key = c.key.slice(6);
      }
    }
    return super.migrateData(source, options);
  }

  /** @inheritDoc */
  _getEffectAutomationData(execution) {
    const data = super._getEffectAutomationData(execution);
    data.changes = data.changes.filter(c => c.target !== "self").map(c =>
      c.target === "applied" ? { ...c, target: "self" } : c
    );
    return data;
  }

  /** @inheritDoc */
  getChanges() {
    return this.changes.map(c => ({
      ...c,
      priority: c.priority ?? TeriockActiveEffect.CHANGE_TYPES[c.type]?.defaultPriority ?? 0,
      value: typeof c.value === "string" && foundry.data.validators.isJSON(c.value) ? JSON.parse(c.value) : c.value,
    }));
  }

  /**
   * @inheritDoc
   * @returns {Promise<HTMLDivElement>}
   */
  async getEditor(config = {}) {
    const html = await TeriockTextEditor.renderTemplate("teriock/sheets/shared/changes", {
      changesData: this._source.changes,
      changesPath: `${this.localPath}.changes`,
      editable: this.getNearestDocument()?.sheet?.isEditable,
      fieldDefs: this.schema.fields.changes.element.fields,
      rootId: [config.rootId, this.localPath].filterJoin("-"),
      types: TeriockActiveEffect.CHANGE_TYPES,
      valuePath: `_source.${this.localPath}.changes`,
    });
    return foundry.utils.parseHTML(html);
  }
}
