import abilityConfig from "./ability-config.mjs";
import actorConfig from "./actor-config.mjs";
import affinityConfig from "./affinity-config.mjs";
import attributeConfig from "./attribute-config.mjs";
import calendarConfig from "./calendar-config.mjs";
import categoryConfig from "./category-config.mjs";
import changeConfig from "./change-config.mjs";
import classConfig from "./class-config.mjs";
import combatConfig from "./combat-config.mjs";
import commandConfig from "./command-config.mjs";
import competenceConfig from "./competence-config.mjs";
import costConfig from "./cost-config.mjs";
import currencyConfig from "./currency-config.mjs";
import deathBagConfig from "./death-bag-config.mjs";
import displayConfig from "./display-config.mjs";
import documentBehaviorConfig from "./document-behavior-config.mjs";
import effectConfig from "./effect-config.mjs";
import elderSorceryConfig from "./elder-sorcery-config.mjs";
import equipmentConfig from "./equipment-config.mjs";
import hackConfig from "./hack-config.mjs";
import harmConfig from "./harm-config.mjs";
import kindConfig from "./kind-config.mjs";
import lengthConfig from "./length-config.mjs";
import mathConfig from "./math-config.mjs";
import metaphysicsConfig from "./metaphysics-config.mjs";
import morphConfig from "./morph-config.mjs";
import pathConfig from "./path-config.mjs";
import piercingConfig from "./piercing-config.mjs";
import rarityConfig from "./rarity-config.mjs";
import referenceConfig from "./reference-config.mjs";
import ruleConfig from "./rule-config.mjs";
import sectionConfig from "./section-config.mjs";
import socialStatusConfig from "./social-status-config.mjs";
import speciesConfig from "./species-config.mjs";
import statConfig from "./stat-config.mjs";
import terrainConfig from "./terrain-config.mjs";
import timeConfig from "./time-config.mjs";
import tipConfig from "./tip-config.mjs";
import tradecraftConfig from "./tradecraft-config.mjs";
import triggerConfig from "./trigger-config.mjs";
import weightConfig from "./weight-config.mjs";

const config = {
  ability: abilityConfig,
  actor: actorConfig,
  affinity: affinityConfig,
  attribute: attributeConfig,
  calendar: calendarConfig,
  category: categoryConfig,
  change: changeConfig,
  class: classConfig,
  combat: combatConfig,
  command: commandConfig,
  competence: competenceConfig,
  cost: costConfig,
  currency: currencyConfig,
  deathBag: deathBagConfig,
  display: displayConfig,
  documentBehavior: documentBehaviorConfig,
  effect: effectConfig,
  elderSorcery: elderSorceryConfig,
  equipment: equipmentConfig,
  hack: hackConfig,
  harm: harmConfig,
  kind: kindConfig,
  length: lengthConfig,
  math: mathConfig,
  metaphysics: metaphysicsConfig,
  morph: morphConfig,
  path: pathConfig,
  piercing: piercingConfig,
  rarity: rarityConfig,
  reference: referenceConfig,
  rule: ruleConfig,
  section: sectionConfig,
  socialStatus: socialStatusConfig,
  species: speciesConfig,
  stat: statConfig,
  terrain: terrainConfig,
  time: timeConfig,
  tip: tipConfig,
  tradecraft: tradecraftConfig,
  trigger: triggerConfig,
  weight: weightConfig,

  Activation:
    /** @type {Teriock.Config.PseudoDocumentEntry<typeof BaseActivation>} */ ({
      dataModels: {},
      typeHints: {},
      typeIcons: {},
      typeLabels: {},
    }),
  Affinity:
    /** @type {Teriock.Config.PseudoDocumentEntry<typeof BaseAffinity>} */ ({
      dataModels: {},
      typeHints: {},
      typeIcons: {},
      typeLabels: {},
    }),
  Automation:
    /** @type {Teriock.Config.PseudoDocumentEntry<typeof BaseAutomation>} */ ({
      dataModels: {},
      typeHints: {},
      typeIcons: {},
      typeLabels: {},
    }),
  Expiration:
    /** @type {Teriock.Config.PseudoDocumentEntry<typeof BaseExpiration>} */ ({
      dataModels: {},
      typeHints: {},
      typeIcons: {},
      typeLabels: {},
    }),
};

export default config;
