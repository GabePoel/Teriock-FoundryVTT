import { preLocalizeObject } from "../../helpers/localization.mjs";

// no sort
/** @satisfies {Record<string, Teriock.Config.AdvancementTargetEntry>} */
const targets = {
  self: { label: "TERIOCK.EFFECT.CHANGES.TARGETS.self" },
  item: { documentName: "Item", label: "DOCUMENT.Item" },
  actor: { documentName: "Actor", label: "DOCUMENT.Actor" },
};

export default { targets };

preLocalizeObject("CONFIG.advancement.targets", { key: "label" });
