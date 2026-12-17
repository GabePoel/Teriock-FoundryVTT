import { createElement } from "../../../utils/_module.mjs";

/** @type {Teriock.Enrichment.EnricherConfig} */
const lookupEnricher = {
  format: { aliases: ["lookup"], hasConfig: true, hasMultipleArguments: true, type: "display" },
  process: async (inputs, options) => {
    const key = inputs.arguments[0]?.replace(/^@/, "");
    let rollData = options?.rollData ?? options?.relativeTo?.getRollData?.() ?? {};
    if (typeof rollData === "function") { rollData = rollData(); }
    const value = key ? foundry.utils.getProperty(rollData, key) : undefined;
    let textContent = ["boolean", "number", "string"].includes(typeof value) ? String(value) : "";
    switch (inputs.config.style) {
      case "upper":
        textContent = textContent.toLocaleUpperCase(game.i18n.lang);
        break;
      case "lower":
        textContent = textContent.toLocaleLowerCase(game.i18n.lang);
        break;
      case "capital":
        textContent = textContent.capitalize();
        break;
      case "title":
        textContent = textContent.titleCase();
        break;
      default:
        break;
    }
    return createElement("span", { textContent });
  },
};

export default lookupEnricher;
