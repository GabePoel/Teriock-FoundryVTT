import { createElement, makeIconElement, toClass, toSlug } from "../../utils/_module.mjs";

/**
 * @import { FormInputConfig } from "@common/data/_types.mjs";
 * @import { DataField } from "@common/data/fields.mjs";
 */

/**
 * Make a unique element ID.
 * @param {object} options
 * @param {...string} parts
 * @returns {string}
 */
function makeElementId(options, ...parts) {
  return [options.data?.root?.appId, ...parts].filterJoin("-").replace(/\s+/g, "-");
}

/**
 * Add classes that style a form.
 * @param {AbstractData} model
 * @param {object} [options]
 * @param {{ path?: string }} [options.hash]
 * @returns {string}
 */
function formClasses(model, options = { hash: {} }) {
  const path = String(options.hash.path ?? "");
  const isChanged = foundry.utils.hasProperty(model?.overrides, path)
    && game.settings.get("teriock", "highlightModifiedValues");
  const isFixed = !isChanged && model?.system?.fixedPaths?.has?.(path);
  return toClass(["teriock-form-value", isChanged && "teriock-form-changed", isFixed && "teriock-form-fixed"]);
}

/**
 * @param {DataField} field
 * @param {{ hash: FormInputConfig & { icon: string } }} options
 * @returns {Handlebars.SafeString}
 */
function formIcon(field, options = {}) {
  const icon = makeIconElement(options.hash.icon, "solid");
  icon.dataset.tooltip = field.label;
  return new Handlebars.SafeString(
    createElement("label", { childNodes: [icon, field.toInput(options.hash)], className: "teriock-icon-input-group" })
      .outerHTML,
  );
}

/**
 * Make a box that changes value on hover.
 * @param {AbstractData} model
 * @param {object} [options]
 * @returns {Handlebars.SafeString}
 * @deprecated
 * @todo Find a way to replace this with block helpers?
 */
function formHover(model, options = { hash: {} }) {
  const {
    action,
    cssClass = "",
    dataset = {},
    icon,
    path = "",
    paths = path,
    selected,
    selectedFormat,
    unselected,
    unselectedFormat,
  } = options.hash;
  if (icon) { dataset.icon = icon; }
  if (action) { dataset.action = action; }
  if (paths) { dataset.paths = paths; }
  const dataAttrs = Object.entries(dataset).map(([k, v]) => `data-${toSlug(k, { convertCamel: true })}="${v}"`).join(
    " ",
  );
  const unselectedValue = unselectedFormat ?? unselected;
  const selectedValue = selected === null ? unselectedValue : selectedFormat ?? selected;
  const buttonClass = toClass([
    "affix",
    cssClass,
    formClasses(model, { hash: { path } }),
    selected === null && "details-muted",
  ]);
  const id = options.hash.id ?? makeElementId(options, action, paths || dataset.path);
  return new Handlebars.SafeString(`
    <button type="button" id="${id}" class="${buttonClass}" ${dataAttrs}>
      <span class="selected">${selectedValue}</span>
      <span class="unselected">${unselectedValue}</span>
    </button>
  `);
}

export default { formClasses, formHover, formIcon };
