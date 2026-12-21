import { preLocalizeObject } from "../../helpers/localization.mjs";
import { icons, thumbnails } from "../display/_module.mjs";

const { document: img } = thumbnails.manifest;

export default {
  /**
   * Subtypes marked `developer` are only offered in developer mode.
   * @enum {Teriock.Config.PageSubtypeEntry}
   */
  subtypes: {
    alternate: {
      developer: true,
      icon: icons.manifest.document.alternate,
      img: img.alternate,
      label: "TERIOCK.RULE.SUBTYPES.alternate",
    },
    classification: {
      icon: icons.manifest.equipment.classifications,
      img: img.classification,
      label: "TERIOCK.RULE.SUBTYPES.classification",
    },
    core: { developer: true, icon: icons.manifest.document.core, img: img.core, label: "TERIOCK.RULE.SUBTYPES.core" },
    delivery: {
      developer: true,
      icon: icons.manifest.ability.delivery,
      img: img.delivery,
      label: "TERIOCK.RULE.SUBTYPES.delivery",
    },
    domain: { icon: icons.manifest.document.domain, img: img.domain, label: "TERIOCK.RULE.SUBTYPES.domain" },
    effect: { icon: icons.manifest.ability.effectType, img: img.effect, label: "TERIOCK.RULE.SUBTYPES.effect" },
    element: { icon: icons.manifest.document.element, img: img.element, label: "TERIOCK.RULE.SUBTYPES.element" },
    expansion: {
      developer: true,
      icon: icons.manifest.ability.expansion,
      img: img.expansion,
      label: "TERIOCK.RULE.SUBTYPES.expansion",
    },
    faction: { icon: icons.manifest.document.faction, img: img.faction, label: "TERIOCK.RULE.SUBTYPES.faction" },
    family: { icon: icons.manifest.species.families, img: img.family, label: "TERIOCK.RULE.SUBTYPES.family" },
    interaction: {
      developer: true,
      icon: icons.manifest.ability.interaction,
      img: img.interaction,
      label: "TERIOCK.RULE.SUBTYPES.interaction",
    },
    keyword: {
      developer: true,
      icon: icons.manifest.document.keyword,
      img: img.keyword,
      label: "TERIOCK.RULE.SUBTYPES.keyword",
    },
    lore: { developer: true, icon: icons.manifest.document.lore, img: img.lore, label: "TERIOCK.RULE.SUBTYPES.lore" },
    maneuver: {
      developer: true,
      icon: icons.manifest.ability.execution,
      img: img.maneuver,
      label: "TERIOCK.RULE.SUBTYPES.maneuver",
    },
    package: {
      developer: true,
      icon: icons.manifest.ability.package,
      img: img.package,
      label: "TERIOCK.RULE.SUBTYPES.package",
    },
    source: { icon: icons.manifest.document.source, img: img.source, label: "TERIOCK.RULE.SUBTYPES.source" },
    style: { icon: icons.manifest.document.style, img: img.style, label: "TERIOCK.RULE.SUBTYPES.style" },
    target: {
      developer: true,
      icon: icons.manifest.ability.target,
      img: img.target,
      label: "TERIOCK.RULE.SUBTYPES.target",
    },
    terrain: { icon: icons.manifest.ui.terrain, img: img.terrain, label: "TERIOCK.RULE.SUBTYPES.terrain" },
    tradecraft: {
      developer: true,
      icon: icons.manifest.document.tradecraft,
      img: img.tradecraft,
      label: "TERIOCK.RULE.SUBTYPES.tradecraft",
    },
    trait: { icon: icons.manifest.species.traits, img: img.trait, label: "TERIOCK.RULE.SUBTYPES.trait" },
  },
};

preLocalizeObject("CONFIG.rule.subtypes", { keys: ["label"], sort: true });
