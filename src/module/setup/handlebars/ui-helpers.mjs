import { createElement, makeIcon, makeIconClass, makeIconElement, makeMedia, toClass } from "../../utils/_module.mjs";

/**
 * Render a row of chips as HTML. Chips without an icon or a label are skipped.
 * @param {Teriock.Display.DisplayChip[]} [chips]
 * @param {object} options
 * @param {{ tooltips?: boolean }} options.hash
 * @returns {Handlebars.SafeString}
 */
function chipsHelper(chips, { hash: { tooltips = true } }) {
  const childNodes = (chips || []).filter(c => c.icon || c.label).map(({ icon, label, tooltip }) =>
    createElement("div", {
      childNodes: [
        icon && createElement("div", { childNodes: [makeIconElement(icon, "light")], className: "teriock-chip-icon" }),
        label && createElement("div", { className: "teriock-chip-label", innerHTML: _loc(label) }),
      ].filter(Boolean),
      className: "teriock-chip",
      ...(tooltips && tooltip && { dataset: { tooltip, tooltipDirection: "DOWN" } }),
    })
  );
  if (!childNodes.length) { return new Handlebars.SafeString(""); }
  return new Handlebars.SafeString(
    createElement("div", { childNodes: childNodes.flatMap(c => [c, " "]), className: "teriock-chips" }).outerHTML,
  );
}

/**
 * Render an info icon that shows a rules tooltip on hover.
 * @param {string} identifier
 * @param {object} [options]
 * @param {{ dataset?: object, noImg?: boolean, noTable?: boolean }} [options.hash]
 * @returns {Handlebars.SafeString}
 */
function infoIcon(identifier, options = { hash: {} }) {
  if (!game.settings.get("teriock", "showInfoIcons")) { return new Handlebars.SafeString(""); }
  const { dataset = {}, noImg, noTable } = options.hash;
  const tooltipClass = toClass([noImg && "teriock-no-img", noTable && "teriock-no-table"]);
  const anchor = createElement("a", {
    childNodes: [makeIconElement(TERIOCK.DISPLAY.icons.manifest.ui.info, "light")],
    className: "teriock-info-icon",
    dataset: {
      action: "openInfo",
      link: "",
      tooltipClass,
      tooltipDirection: "RIGHT",
      tooltipIdentifier: String(identifier),
      ...dataset,
    },
  });
  return new Handlebars.SafeString(anchor.outerHTML);
}

/**
 * Render an icon element as HTML.
 * @see {@link makeIcon}
 * @param {string} icon
 * @param {...string} styles
 * @returns {string}
 */
function makeIconHelper(icon, ...styles) {
  return new Handlebars.SafeString(makeIcon(icon, ...styles));
}

/**
 * Render an image or video element as HTML.
 * @see {@link makeMedia}
 * @param {string} src
 * @param {object} options
 * @param {{ alt?: string, cssClass?: string, dataset?: object, loading?: "eager"|"lazy" }} options.hash
 * @returns {Handlebars.SafeString}
 */
function makeMediaHelper(src, options) {
  return new Handlebars.SafeString(makeMedia(src, options.hash));
}

export default { chips: chipsHelper, infoIcon, makeIcon: makeIconHelper, makeIconClass, makeMedia: makeMediaHelper };
