import { _sloc, localizeChoices } from "../helpers/localization.mjs";
import { objectMap } from "./object.mjs";
import { toSlug } from "./string.mjs";

/**
 * @import { ApplicationRenderOptions } from "@client/applications/_types.mjs";
 * @import { ApplicationV2 } from "@client/applications/api/_module.mjs";
 * @import { DataField } from "@client/data/fields.mjs";
 * @import { DataModel } from "@client/abstract/data.mjs";
 * @import { FormSelectOption } from "@client/applications/forms/fields.mjs";
 * @import { CalendarData } from "@client/data/_module.mjs";
 * @import { TimeComponents } from "@client/data/_types.mjs";
 */

/**
 * Create an element with pre-defined attributes. These can use the normal foundry "." notation.
 * @template {keyof HTMLElementTagNameMap} K
 * @param {K} tagName
 * @param {Partial<HTMLElementTagNameMap[K]> & object} [attributes]
 * @returns {HTMLElementTagNameMap[K]}
 */
export function createElement(tagName, attributes = {}) {
  const element = document.createElement(tagName);
  for (const [k, v] of Object.entries(foundry.utils.flattenObject(attributes))) {
    if (k.includes(".")) { foundry.utils.setProperty(element, k, v); }
    else { element[k] = v; }
  }
  return element;
}

/**
 * Create an HTML image or video depending on the file extension of its source.
 * @param {string} src
 * @param {object} [options]
 * @param {string} [options.alt]
 * @param {string} [options.cssClass]
 * @param {Record<string, string>} [options.dataset]
 * @param {"eager"|"lazy"} [options.loading]
 * @returns {string}
 */
export function makeMedia(src, { alt, cssClass, dataset = {}, loading } = {}) {
  const isVideo = foundry.helpers.media.VideoHelper.hasVideoExtension(src);
  const attributes = { class: cssClass, [isVideo ? "aria-label" : "alt"]: alt ?? "", loading, src };
  for (const [k, v] of Object.entries(dataset)) { attributes[`data-${toSlug(k, { convertCamel: true })}`] = v; }
  const html = Object.entries(attributes).filter(([_k, v]) => v !== null && v !== undefined).map(([k, v]) =>
    `${k}="${foundry.utils.escapeHTML(String(v))}"`
  ).join(" ");
  return isVideo ? `<video ${html} autoplay loop muted playsinline></video>` : `<img ${html}>`;
}

/**
 * Join CSS classes into a className string.
 * @param {Iterable<string>|string|null|undefined} [classes]
 * @returns {string}
 */
export function toClass(classes) {
  if (typeof classes === "string") { return classes; }
  return typeof classes?.[Symbol.iterator] === "function" ? Array.from(classes).filterJoin(" ") : "";
}

/**
 * Make fields fancy.
 * @param {Teriock.Display.DisplayField[]} displayFields
 * @returns {Teriock.Display.FancyDisplayField[]}
 */
export function fancifyFields(displayFields) {
  return displayFields.map(f => ({
    classes: [],
    dataset: {},
    editable: true,
    label: "",
    visible: true,
    ...(typeof f === "string" ? { path: f } : f),
  })).filter(f => f.visible);
}

/**
 * Pre-process grouped choices into something that {@link SelectInputConfig} can read.
 * @param {Teriock.Fields.DynamicChoices} choices
 * @param {object} [options]
 * @param {boolean} [options.localize]
 * @param {boolean} [options.none] - Prepend a blank "None" choice.
 * @returns {Record<string, FormSelectOption>}
 */
export function formatDynamicSelectOptions(choices = {}, options = {}) {
  const out = {};
  for (const group of Object.values(choices)) {
    const groupLabel = options.localize ? _loc(group.label) : group.label;
    for (const [choiceValue, choiceLabel] of Object.entries(group.choices)) {
      out[choiceValue] = { group: groupLabel, label: options.localize ? _loc(choiceLabel) : choiceLabel };
    }
  }
  return options.none ? teriock.helpers.localization.choicesWithNone(out) : out;
}

/**
 * Grouped change type choices.
 * @param {Teriock.Changes.Type[]} [types] - Restricts the choices to this subset of change types.
 * @returns {Record<string, FormSelectOption>}
 */
export function changeTypeChoices(types) {
  const groups = objectMap(TERIOCK.CONFIG.change.typeGroups, label => ({ choices: {}, label: _sloc(label) }));
  for (const [type, { label }] of Object.entries(ActiveEffect.CHANGE_TYPES)) {
    if (type === "custom" || (types && !types.includes(type))) { continue; }
    groups[TERIOCK.CONFIG.change.types[type]?.group ?? "other"].choices[type] = label;
  }
  for (const group of Object.values(groups)) { group.choices = localizeChoices(group.choices); }
  return formatDynamicSelectOptions(groups);
}

/**
 * Format an amount of gold pieces like `₲10` or `-₲10`.
 * @param {number|string} amount
 * @returns {string}
 */
export function formatGp(amount) {
  const value = String(amount);
  const sign = value.startsWith("-") ? "-" : "";
  return sign + _loc("TERIOCK.SYSTEMS.Equipment.PANELS.price", { value: value.slice(sign.length) });
}

/**
 * Format a time like `22:59, 17th of Fifthmoon, Year 100`.
 * @param {CalendarData} calendar
 * @param {TimeComponents} components
 * @returns {string}
 */
export function formatDate(calendar, components) {
  return _loc("TERIOCK.FORMAT.date", {
    day: (components.dayOfMonth + 1).ordinalString(),
    hour: components.hour.paddedString(2),
    minute: components.minute.paddedString(2),
    month: _loc(calendar.months.values[components.month].name),
    year: components.year,
  });
}

/**
 * Iterate through an array with a progress bar using batched processing.
 * @param {Array} arr
 * @param {string} message
 * @param {(item: any) => Promise<void>|void} callback
 * @param {object} [options]
 * @param {number} [options.batch=1]
 * @param {"info"|"success"|"warn"|"error"|"morganti"} [options.style="info"]
 */
export async function progressBar(arr, message, callback, options = {}) {
  const { batch = 1, style = "info" } = options;
  const count = arr.length;
  const progress = ui.notifications[style](message, { pct: 0, progress: true });
  for (let i = 0; i < count; i += batch) {
    const chunk = arr.slice(i, i + batch);
    await Promise.all(chunk.map(item => callback(item)));
    ui.notifications.update(progress, { pct: Math.min((i + batch) / count, 1) });
  }
}

/**
 * Check if a field should be visible.
 * @param {DataField} field
 * @param {DataModel} model
 * @returns {boolean}
 */
export function checkFieldVisibility(field, model) {
  if (game.user.isGM) { return true; }
  for (let f = field; f; f = f.parent) { if (f.options?.gm) { return false; } }
  for (let f = field; f; f = f.parent) {
    if (f.options?.secret) {
      return model?.getNearestDocument()?.isSecret === false;
    }
  }
  return true;
}

/**
 * Re-render all applications of a given class.
 * @template {typeof ApplicationV2} TApplication
 * @param {TApplication} applicationClass
 * @param {boolean|ApplicationRenderOptions} [options=false]
 * @param {(app: InstanceType<TApplication>) => boolean} [filter=Boolean]
 * @returns {Promise<InstanceType<TApplication>[]>}
 */
export async function renderApplications(applicationClass, options = false, filter = Boolean) {
  return Promise.all([...applicationClass.instances()].filter(filter).map(a => a.render(options)));
}
