import { toSlug } from "./string.mjs";

/**
 * @import { ApplicationRenderOptions } from "@client/applications/_types.mjs";
 * @import { ApplicationV2 } from "@client/applications/api/_module.mjs";
 * @import { DataField } from "@client/data/fields.mjs";
 * @import { DataModel } from "@client/abstract/data.mjs";
 * @import { FormSelectOption, SelectInputConfig } from "@client/applications/forms/fields.mjs";
 * @import { CalendarData } from "@client/data/_module.mjs";
 * @import { TimeComponents } from "@client/data/_types.mjs";
 */

/**
 * Create an element with pre-defined attributes. These can use the normal foundry "." notation.
 * @template {keyof HTMLElementTagNameMap} K
 * @param {K} tagName
 * @param {Partial<HTMLElementTagNameMap[K]> & { childNodes?: (Node|string)[] } & object} [attributes]
 * @returns {HTMLElementTagNameMap[K]}
 */
export function createElement(tagName, { childNodes = [], ...attributes } = {}) {
  const element = document.createElement(tagName);
  for (const [k, v] of Object.entries(foundry.utils.flattenObject(attributes))) {
    if (k.includes(".")) { foundry.utils.setProperty(element, k, v); }
    else { element[k] = v; }
  }
  element.append(...childNodes);
  return element;
}

/**
 * Find elements matching the selector including the root.
 * @param {ParentNode} root
 * @param {string} selector
 * @returns {HTMLElement[]}
 */
export function findMatchingElements(root, selector) {
  const matches = [];
  if (root instanceof Element && root.matches(selector)) { matches.push(root); }
  matches.push(...root.querySelectorAll(selector));
  return matches;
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
  const attributes = {
    class: isVideo ? toClass([cssClass, "teriock-video"]) : cssClass,
    [isVideo ? "aria-label" : "alt"]: alt ?? "",
    loading,
    src,
  };
  for (const [k, v] of Object.entries(dataset)) { attributes[`data-${toSlug(k, { convertCamel: true })}`] = v; }
  const html = Object.entries(attributes).filter(([_k, v]) => v !== null && v !== undefined).map(([k, v]) =>
    `${k}="${foundry.utils.escapeHTML(String(v))}"`
  ).join(" ");
  return isVideo ? `<video ${html} autoplay loop muted playsinline></video>` : `<img ${html}>`;
}

/**
 * Play the looping videos from {@link makeMedia} only while they are visible.
 * @param {Window} [win]
 */
export function observeLoopingVideos(win = window) {
  const selector = "video.teriock-video";
  const visibility = new win.IntersectionObserver(entries => {
    for (const { isIntersecting, target } of entries) {
      if (isIntersecting) { target.play().catch(() => {}); }
      else { target.pause(); }
    }
  });
  const forVideos = (nodes, fn) => {
    for (const node of nodes) {
      if (node.nodeType !== Node.ELEMENT_NODE) { continue; }
      if (node.matches(selector)) { fn(node); }
      for (const video of node.querySelectorAll(selector)) { fn(video); }
    }
  };
  forVideos([win.document.body], video => visibility.observe(video));
  new win.MutationObserver(records => {
    for (const { addedNodes, removedNodes } of records) {
      forVideos(removedNodes, video => visibility.unobserve(video));
      forVideos(addedNodes, video => visibility.observe(video));
    }
  }).observe(win.document.body, { childList: true, subtree: true });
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
 * Format a stat cost like `2 MP` or `₲10`.
 * @param {string} stat
 * @param {number|string} amount
 * @returns {string}
 */
export function formatCost(stat, amount) {
  if (stat === "gp") { return formatGp(amount); }
  return _loc("TERIOCK.FORMAT.ValuedName", { name: TERIOCK.CONFIG.stat[stat]?.abbreviation, value: amount });
}

/**
 * Format an amount of gold pieces like `₲10` or `-₲10`.
 * @param {number|string} amount
 * @returns {string}
 */
export function formatGp(amount) {
  const value = String(amount);
  const sign = value.startsWith("-") ? "-" : "";
  return sign + _loc("TERIOCK.EQUIPMENT.Price", { value: value.slice(sign.length) });
}

/**
 * Format a time like `22:59, 17th of Fifthmoon, Year 16996`.
 * @param {CalendarData} calendar
 * @param {TimeComponents} components
 * @returns {string}
 */
export function formatDate(calendar, components) {
  return _loc("TERIOCK.FORMAT.Date", {
    day: (components.dayOfMonth + 1).ordinalString(),
    hour: components.hour.paddedString(2),
    minute: components.minute.paddedString(2),
    month: _loc(calendar.months.values[components.month].name),
    year: components.year,
  });
}

/**
 * Split a stat bar into its visible segments, with widths as percentages. The bar ranges from zero to the maximum while
 * the value is positive and from the minimum to zero otherwise.
 * @param {Partial<Teriock.Models.CoreStat>} stat
 * @returns {{ key: string, width: number }[]}
 */
export function getBarSegments({ max = 0, min = 0, morganti = 0, temp = 0, value = 0 }) {
  const isNegative = value <= 0 && min < 0;
  const start = isNegative ? min : 0;
  const end = isNegative ? Math.min(0, max) : max;
  if (isNegative) { morganti = -end; }
  const total = end - start + temp + morganti;
  const filledKey = isNegative ? "lost" : "left";
  const emptyKey = isNegative ? "deficit" : "lost";
  const segments = [[filledKey, value - start], ["temp", temp], [emptyKey, end - value], ["morganti", morganti]];
  return segments.filter(([_key, size]) => size > 0).map(([key, size]) => ({ key, width: (size / total) * 100 }));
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
  if (!count) { return; }
  const progress = ui.notifications[style](message, { pct: 0, progress: true });
  let done = 0;
  try {
    for (let i = 0; i < count; i += batch) {
      await Promise.all(
        arr.slice(i, i + batch).map(async item => {
          await callback(item);
          ui.notifications.update(progress, { pct: ++done / count });
        }),
      );
    }
  } catch (err) {
    ui.notifications.remove(progress);
    throw err;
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
