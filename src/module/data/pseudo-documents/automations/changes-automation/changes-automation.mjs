import { TeriockTextEditor } from "../../../../applications/ux/_module.mjs";
import { TeriockActiveEffect } from "../../../../documents/_module.mjs";
import { _sloc, localizeChoices } from "../../../../helpers/localization.mjs";
import { formatDynamicSelectOptions, mergeMetadata, objectMap, toId } from "../../../../utils/_module.mjs";
import { ChangeValueField } from "../../../fields/_module.mjs";
import { qualifierField } from "../../../fields/tools/builders.mjs";
import { BaseAutomation } from "../abstract/_module.mjs";

const { fields } = foundry.data;

/**
 * @import { FormSelectOption } from "@client/applications/forms/fields.mjs";
 */

export default class ChangesAutomation extends BaseAutomation {
  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, { tags: { changes: true, passive: true }, type: "changes" });

  /** @inheritDoc */
  static _cleanData(data, options, _state) {
    super._cleanData(data, options, _state);
    const { child, defaultPhase, phase, targets } = TERIOCK.CONFIG.change;
    const previous = _state.source?.changes;
    for (const [i, c] of (data.changes ?? []).entries()) {
      const old = previous?.length === data.changes.length ? previous[i] : null;
      if (old && old.target !== c.target && old.key === c.key) { c.key = ""; }
      if (!targets[c.target]?.child) { continue; }
      const keys = Object.keys(child.paths).filter(k => child.paths[k].targets.includes(c.target));
      if (!keys.includes(c.key)) { c.key = keys.find(k => child.paths[k].initial) ?? keys[0]; }
      if (!child.paths[c.key].types.includes(c.type)) { c.type = child.paths[c.key].types[0]; }
      if (!phase[c.phase]?.appliesToChildren) { c.phase = defaultPhase; }
    }
  }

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
          qualifier: qualifierField({
            hint: "TERIOCK.SCHEMA.Change.qualifier.hint",
            initial: "1",
            label: "TERIOCK.SCHEMA.Change.qualifier.label",
          }),
          target: new fields.StringField({
            choices: objectMap(TERIOCK.CONFIG.change.targets, t => t.label, { localize: true }),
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
    const { key: changeKey, phase, target, type } = this._source.changes[index] ?? {};
    const { child, phase: phaseConfig, targets } = TERIOCK.CONFIG.change;
    const isChild = targets[target]?.child;
    if (key === "key" && isChild) {
      inputConfig.blank = false;
      inputConfig.choices = changePathChoices(target);
    }
    if (key === "type") { inputConfig.choices = changeTypeChoices(isChild ? child.paths[changeKey]?.types : null); }
    if (key === "phase") {
      groupConfig.hint = TeriockActiveEffect.CHANGE_PHASES[phase]?.hint;
      inputConfig.choices = isChild
        ? objectMap(phaseConfig, p => p.label, { filter: p => p.appliesToChildren })
        : objectMap(TeriockActiveEffect.CHANGE_PHASES, p => p.label);
      inputConfig.localize = true;
    }
    if (key === "qualifier") { inputConfig.context = targets[target]?.context; }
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
    const html = await TeriockTextEditor.renderTemplate("teriock/ui/changes", {
      changes: this._source.changes.map((c, i) => {
        const paths = ["target", "qualifier", "hr", "key", "type", "value", "hr", "phase", "priority"];
        if (TERIOCK.CONFIG.change.targets[c.target]?.suppressible) { paths.push("applyIfSuppressed"); }
        return {
          collapsibleId: `change-${toId(this.uuid, { hash: true })}-${i}`,
          formEditor: this._makeFormGroups(paths.map(p => (p === "hr" ? p : `changes.${i}.${p}`)), config).map(e =>
            e.outerHTML
          ).join(""),
          label: _loc("TERIOCK.CHANGES.NAME", { key: c.key || _loc("TERIOCK.CHANGES.empty"), number: i + 1 }),
        };
      }),
      uuid: this.uuid,
    });
    editor.append(foundry.utils.parseHTML(html));
    return editor;
  }
}

/**
 * Grouped choices for the child change paths that apply to a target.
 * @todo Generalize this for parent changes as well some day.
 * @param {Teriock.Changes.ChildTarget} target
 * @returns {Record<string, FormSelectOption>}
 */
function changePathChoices(target) {
  const { groups, paths } = TERIOCK.CONFIG.change.child;
  const out = {};
  for (const [path, { group, label, targets }] of Object.entries(paths)) {
    if (!targets.includes(target)) { continue; }
    out[group] ??= { choices: {}, label: groups[group] };
    out[group].choices[path] = group === "boosts" ? _loc("TERIOCK.CHANGES.commandBoosts", { command: label }) : label;
  }
  return formatDynamicSelectOptions(out);
}

/**
 * Grouped change type choices.
 * @param {Teriock.Changes.Type[]} [types] - Restricts the choices to this subset of change types.
 * @returns {Record<string, FormSelectOption>}
 */
function changeTypeChoices(types) {
  const groups = objectMap(TERIOCK.CONFIG.change.typeGroups, label => ({ choices: {}, label: _sloc(label) }));
  for (const [type, { label }] of Object.entries(ActiveEffect.CHANGE_TYPES)) {
    if (type === "custom" || (types && !types.includes(type))) { continue; }
    groups[TERIOCK.CONFIG.change.types[type]?.group ?? "other"].choices[type] = label;
  }
  for (const group of Object.values(groups)) { group.choices = localizeChoices(group.choices); }
  return formatDynamicSelectOptions(groups);
}
