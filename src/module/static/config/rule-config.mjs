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
      label: "TERIOCK.TERMS.RuleSubtypes.alternate",
    },
    classification: {
      icon: icons.manifest.equipment.classifications,
      img: img.classification,
      label: "TERIOCK.TERMS.RuleSubtypes.classification",
    },
    core: {
      developer: true,
      icon: icons.manifest.document.core,
      img: img.core,
      label: "TERIOCK.TERMS.RuleSubtypes.core",
    },
    delivery: {
      developer: true,
      icon: icons.manifest.ability.delivery,
      img: img.delivery,
      label: "TERIOCK.TERMS.RuleSubtypes.delivery",
    },
    domain: { icon: icons.manifest.document.domain, img: img.domain, label: "TERIOCK.TERMS.RuleSubtypes.domain" },
    effect: { icon: icons.manifest.ability.effectType, img: img.effect, label: "TERIOCK.TERMS.RuleSubtypes.effect" },
    element: {
      developer: true,
      icon: icons.manifest.document.element,
      img: img.element,
      label: "TERIOCK.TERMS.RuleSubtypes.element",
    },
    expansion: {
      developer: true,
      icon: icons.manifest.ability.expansion,
      img: img.expansion,
      label: "TERIOCK.TERMS.RuleSubtypes.expansion",
    },
    faction: { icon: icons.manifest.document.faction, img: img.faction, label: "TERIOCK.TERMS.RuleSubtypes.faction" },
    family: { icon: icons.manifest.species.families, img: img.family, label: "TERIOCK.TERMS.RuleSubtypes.family" },
    interaction: {
      developer: true,
      icon: icons.manifest.ability.interaction,
      img: img.interaction,
      label: "TERIOCK.TERMS.RuleSubtypes.interaction",
    },
    keyword: {
      developer: true,
      icon: icons.manifest.document.keyword,
      img: img.keyword,
      label: "TERIOCK.TERMS.RuleSubtypes.keyword",
    },
    lore: {
      developer: true,
      icon: icons.manifest.document.lore,
      img: img.lore,
      label: "TERIOCK.TERMS.RuleSubtypes.lore",
    },
    maneuver: {
      developer: true,
      icon: icons.manifest.ability.execution,
      img: img.maneuver,
      label: "TERIOCK.TERMS.RuleSubtypes.maneuver",
    },
    package: {
      developer: true,
      icon: icons.manifest.ability.package,
      img: img.package,
      label: "TERIOCK.TERMS.RuleSubtypes.package",
    },
    source: { icon: icons.manifest.document.source, img: img.source, label: "TERIOCK.TERMS.RuleSubtypes.source" },
    style: { icon: icons.manifest.document.style, img: img.style, label: "TERIOCK.TERMS.RuleSubtypes.style" },
    target: {
      developer: true,
      icon: icons.manifest.ability.target,
      img: img.target,
      label: "TERIOCK.TERMS.RuleSubtypes.target",
    },
    terrain: { icon: icons.manifest.ui.terrain, img: img.terrain, label: "TERIOCK.TERMS.RuleSubtypes.terrain" },
    tradecraft: {
      developer: true,
      icon: icons.manifest.document.tradecraft,
      img: img.tradecraft,
      label: "TERIOCK.TERMS.RuleSubtypes.tradecraft",
    },
    trait: { icon: icons.manifest.species.traits, img: img.trait, label: "TERIOCK.TERMS.RuleSubtypes.trait" },
  },
};

preLocalizeObject("CONFIG.rule.subtypes", { keys: ["label"], sort: true });
