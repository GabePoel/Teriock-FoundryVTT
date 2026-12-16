import { TeriockTextEditor } from "../../../../applications/ux/_module.mjs";
import { TeriockActiveEffect } from "../../../../documents/_module.mjs";
import { changeTypeChoices, mergeMetadata, objectMap, toId } from "../../../../utils/_module.mjs";
import { ChangeValueField } from "../../../fields/_module.mjs";
import { BaseAutomation } from "../abstract/_module.mjs";

const { fields } = foundry.data;

export default class ChangesAutomation extends BaseAutomation {
  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, { tags: { changes: true, passive: true }, type: "changes" });

  /** @inheritDoc */
  static defineSchema() {
    return Object.assign(super.defineSchema(), {
      changes: new fields.ArrayField(
        new fields.SchemaField({
          applyIfSuppressed: new fields.BooleanField({
            hint: "TERIOCK.SCHEMA.Change.applyIfSuppressed.hint",
            label: "TERIOCK.SCHEMA.Change.applyIfSuppressed.label",
          }),
          key: new fields.StringField({ initial: "", label: "EFFECT.FIELDS.changes.element.key.label" }),
          phase: new fields.StringField({
            blank: false,
            hint: "EFFECT.FIELDS.changes.element.phase.hint",
            initial: TERIOCK.CONFIG.change.defaultPhase,
            label: "EFFECT.FIELDS.changes.element.phase.label",
            required: true,
          }),
          priority: new fields.NumberField({ initial: null, label: "EFFECT.FIELDS.changes.element.priority.label" }),
          target: new fields.StringField({
            choices: objectMap(TERIOCK.CONFIG.change.parent.targets, t => t, { localize: true }),
            initial: "actor",
            label: "TERIOCK.SCHEMA.Change.target.label",
            required: true,
          }),
          type: new fields.StringField({
            blank: false,
            initial: "add",
            label: "EFFECT.FIELDS.changes.element.type.label",
            required: true,
          }),
          value: new ChangeValueField(),
        }),
      ),
    });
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
  _makeFormGroup(path, groupConfig = {}, inputConfig = {}, config = {}) {
    const [, index, key] = path.match(/^changes\.(\d+)\.(\w+)$/) ?? [];
    const change = this._source.changes[index] ?? {};
    const { phase, type } = change;
    if (key === "phase") {
      groupConfig.hint = TeriockActiveEffect.CHANGE_PHASES[phase]?.hint;
      inputConfig.choices = objectMap(TeriockActiveEffect.CHANGE_PHASES, p => p.label);
      inputConfig.localize = true;
    }
    if (key === "type") { inputConfig.choices = changeTypeChoices(); }
    if (inputConfig.choices) { inputConfig.choices[change[key]] ??= change[key]; }
    if (key === "value") { inputConfig.changeType = type; }
    if (key === "priority") { inputConfig.placeholder = TeriockActiveEffect.CHANGE_TYPES[type]?.defaultPriority; }
    return super._makeFormGroup(path, groupConfig, inputConfig, config);
  }

  /** @inheritDoc */
  getChanges() {
    return this.changes.map(c => ({
      ...c,
      priority: c.priority ?? TeriockActiveEffect.CHANGE_TYPES[c.type]?.defaultPriority ?? 0,
      value: typeof c.value === "string" && foundry.data.validators.isJSON(c.value) ? JSON.parse(c.value) : c.value,
    }));
  }

  /** @inheritDoc */
  async getEditor(config = {}) {
    const editor = await super.getEditor(config);
    const paths = ["key", "type", "value", "hr", "target", "phase", "priority", "applyIfSuppressed"];
    const html = await TeriockTextEditor.renderTemplate("teriock/ui/changes", {
      changes: this._source.changes.map((c, i) => ({
        collapsibleId: `change-${toId(this.uuid, { hash: true })}-${i}`,
        formEditor: this._makeFormGroups(paths.map(p => (p === "hr" ? p : `changes.${i}.${p}`)), config).map(e =>
          e.outerHTML
        ).join(""),
        label: _loc("TERIOCK.CHANGES.NAME", { key: c.key || _loc("TERIOCK.CHANGES.empty"), number: i + 1 }),
      })),
      uuid: this.uuid,
    });
    editor.append(foundry.utils.parseHTML(html));
    return editor;
  }
}
