import { TeriockActiveEffect } from "../../../../documents/_module.mjs";
import { _sloc, localizeChoices } from "../../../../helpers/localization.mjs";
import { formatDynamicSelectOptions, mergeMetadata, migrateCommand, objectMap } from "../../../../utils/_module.mjs";
import { ChangeValueField } from "../../../fields/_module.mjs";
import { qualifierField } from "../../../fields/tools/builders.mjs";
import { BaseAutomation } from "../abstract/_module.mjs";

const { fields } = foundry.data;

/**
 * @import { FormSelectOption } from "@client/applications/forms/fields.mjs";
 */

export default class ChangeAutomation extends BaseAutomation {
  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, { tags: { changes: true, passive: true }, type: "change" });

  /** @inheritDoc */
  static _cleanData(data, options, _state) {
    super._cleanData(data, options, _state);
    const { child, defaultPhase, phase, targets } = TERIOCK.CONFIG.change;
    const old = _state.source;
    const c = { ...old, ...data };
    if (old && old.target !== c.target && old.key === c.key) { data.key = c.key = ""; }
    if (!targets[c.target]?.child) { return; }
    const keys = Object.keys(child.paths).filter(k => child.paths[k].targets.includes(c.target));
    if (!keys.includes(c.key)) { data.key = c.key = keys.find(k => child.paths[k].initial) ?? keys[0]; }
    if (!child.paths[c.key].types.includes(c.changeType)) { data.changeType = child.paths[c.key].types[0]; }
    if (!phase[c.phase]?.appliesToChildren) { data.phase = defaultPhase; }
  }

  /** @inheritDoc */
  static defineSchema() {
    return Object.assign(super.defineSchema(), {
      applyIfSuppressed: new fields.BooleanField({
        hint: "TERIOCK.EFFECT.CHANGES.FIELDS.applyIfSuppressed.hint",
        label: "TERIOCK.EFFECT.CHANGES.FIELDS.applyIfSuppressed.label",
      }),
      changeType: new fields.StringField({
        blank: false,
        initial: "add",
        label: "EFFECT.FIELDS.changes.element.type.label",
        required: true,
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
        hint: "TERIOCK.EFFECT.CHANGES.FIELDS.qualifier.hint",
        initial: "1",
        label: "TERIOCK.EFFECT.CHANGES.FIELDS.qualifier.label",
      }),
      target: new fields.StringField({
        choices: TERIOCK.CONFIG.change.targets,
        initial: "actor",
        label: "TERIOCK.EFFECT.CHANGES.FIELDS.target.label",
        required: true,
      }),
      value: new ChangeValueField(),
    });
  }

  /** @inheritDoc */
  static migrateData(source, options) {
    if (["Actor", "Item"].includes(source.target)) { source.target = source.target.toLowerCase(); }
    if (source.target === "actor" && source.key?.startsWith("token.")) {
      source.target = "token";
      source.key = source.key.slice(6);
    }
    if (source.key?.startsWith("system.boosts.")) {
      source.key = `system.boosts.${migrateCommand(source.key.slice(14))}`;
    }
    return super.migrateData(source, options);
  }

  /** @inheritDoc */
  get _formPaths() {
    const paths = ["target", "qualifier", "hr", "key", "changeType", "value", "hr", "phase", "priority"];
    if (TERIOCK.CONFIG.change.targets[this.target]?.suppressible) { paths.push("applyIfSuppressed"); }
    return paths;
  }

  /** @inheritDoc */
  get subtitle() {
    return this.key;
  }

  /** @inheritDoc */
  _getEffectAutomationData(execution) {
    const data = super._getEffectAutomationData(execution);
    if (data.target === "applied") { data.target = "self"; }
    return data;
  }

  /** @inheritDoc */
  _makeFormGroup(path, groupConfig = {}, inputConfig = {}, config = {}) {
    const { changeType, key, phase, target } = this._source;
    const { child, phase: phaseConfig, targets } = TERIOCK.CONFIG.change;
    const isChild = targets[target]?.child;
    if (path === "key" && isChild) {
      inputConfig.blank = false;
      inputConfig.choices = changePathChoices(target);
    }
    if (path === "changeType") { inputConfig.choices = changeTypeChoices(isChild ? child.paths[key]?.types : null); }
    if (path === "phase") {
      groupConfig.hint = TeriockActiveEffect.CHANGE_PHASES[phase]?.hint;
      inputConfig.choices = isChild
        ? objectMap(phaseConfig, p => p.label, { filter: p => p.appliesToChildren })
        : objectMap(TeriockActiveEffect.CHANGE_PHASES, p => p.label);
      inputConfig.localize = true;
    }
    if (path === "qualifier") { inputConfig.context = targets[target]?.context; }
    if (path === "value") { inputConfig.changeType = changeType; }
    if (path === "priority") {
      inputConfig.placeholder = TeriockActiveEffect.CHANGE_TYPES[changeType]?.defaultPriority;
    }
    return super._makeFormGroup(path, groupConfig, inputConfig, config);
  }

  /** @inheritDoc */
  getChanges() {
    return [{
      applyIfSuppressed: this.applyIfSuppressed,
      key: this.key,
      phase: this.phase,
      priority: this.priority ?? TeriockActiveEffect.CHANGE_TYPES[this.changeType]?.defaultPriority ?? 0,
      qualifier: this.qualifier,
      target: this.target,
      type: this.changeType,
      value: typeof this.value === "string" && foundry.data.validators.isJSON(this.value)
        ? JSON.parse(this.value)
        : this.value,
    }];
  }

  /** @inheritDoc */
  async modifyExecutionEffectData(execution, data) {
    if (this.target !== "self") { await super.modifyExecutionEffectData(execution, data); }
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
    out[group].choices[path] = group === "boosts"
      ? _loc("TERIOCK.EFFECT.CHANGES.CommandBoosts", { command: label })
      : label;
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
