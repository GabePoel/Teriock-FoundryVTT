import { dotJoin, mergeMetadata, mixClasses } from "../../../../../utils/_module.mjs";
import { documentSettingsModels } from "../../../../models/settings-models/_module.mjs";
import { AffiliationSystemMixin, GmNotesSystemMixin, TaxonomySystemMixin } from "../../../mixins/_module.mjs";
import AbstractActorSystem from "./abstract-actor-system.mjs";
import * as parts from "./parts/_module.mjs";

const { fields } = foundry.data;

// TODO: Simplify the base actor system and move a bunch of this stuff over to playable actors
// TODO: Inventories, environments(?), and future hypothetical party actors don't need all these parts

/**
 * Base actor data model.
 * @extends {AbstractActorSystem}
 * @implements {Teriock.Models.BaseActorSystemData}
 * @mixes AffiliationSystem
 * @mixes GmNotesSystem
 * @mixes TaxonomySystem
 * @mixes ActorAffinitiesPart
 * @mixes ActorAttributesPart
 * @mixes ActorAutomationPart
 * @mixes ActorCapacitiesPart
 * @mixes ActorCombatPart
 * @mixes ActorConditionsPart
 * @mixes ActorCoverPart
 * @mixes ActorDeathBagPart
 * @mixes ActorHacksPart
 * @mixes ActorInformationPart
 * @mixes ActorMagicPart
 * @mixes ActorMoneyPart
 * @mixes ActorMovementPart
 * @mixes ActorScalingPart
 * @mixes ActorSensesPart
 * @mixes ActorStatsPart
 * @mixes ActorTokenPart
 * @mixes ActorTradecraftsPart
 * @mixes ActorMorphPart
 * @mixes ActorPseudoDocumentsPart
 */
export default class BaseActorSystem
  extends mixClasses(
    AbstractActorSystem,
    AffiliationSystemMixin,
    GmNotesSystemMixin,
    TaxonomySystemMixin,
    parts.ActorStatsPart,
    parts.ActorConditionsPart,
    parts.ActorAutomationPart,
    parts.ActorScalingPart,
    parts.ActorHacksPart,
    parts.ActorCombatPart,
    parts.ActorCoverPart,
    parts.ActorTradecraftsPart,
    parts.ActorAttributesPart,
    parts.ActorCapacitiesPart,
    parts.ActorMorphPart,
    parts.ActorDeathBagPart,
    parts.ActorInformationPart,
    parts.ActorMagicPart,
    parts.ActorMoneyPart,
    parts.ActorMovementPart,
    parts.ActorSensesPart,
    parts.ActorAffinitiesPart,
    parts.ActorTokenPart,
    parts.ActorPseudoDocumentsPart,
  )
{
  /** @inheritDoc */
  static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.ACTOR"];

  /**
   * @inheritDoc
   * @type {Teriock.Metadata.ActorSystemMetadata}
   */
  static metadata = mergeMetadata(super.metadata, {
    associationTypes: [
      "backstory",
      "blessing",
      "curse",
      "familiar",
      "pact",
      "power",
      "rank",
      "scar",
      "sorcery",
      "species",
    ],
    childTypes: [
      "archetype",
      "attunement",
      "backstory",
      "base",
      "blessing",
      "body",
      "condition",
      "consequence",
      "cover",
      "curse",
      "equipment",
      "familiar",
      "fluency",
      "hack",
      "holiday",
      "insanity",
      "mount",
      "pact",
      "power",
      "rank",
      "resource",
      "scar",
      "sorcery",
      "species",
    ],
    descriptionPath: "system.description",
    documentName: "Actor",
    playable: true,
  });

  /** @inheritDoc */
  static defineSchema() {
    return Object.assign(super.defineSchema(), {
      settings: new fields.EmbeddedDataField(documentSettingsModels.actor),
    });
  }

  /**
   * Attribute panel chips.
   * @returns {Teriock.Display.DisplayChip[]}
   */
  get _attributeChips() {
    return Object.entries(TERIOCK.CONFIG.attribute).map(([k, v]) => ({
      icon: v.icon,
      label: _loc("TERIOCK.FORMAT.ValuedName", { name: v.abbreviation, value: this.attributes[k].score }),
      tooltip: "TERIOCK.ATTRIBUTE.Attributes",
    }));
  }

  /**
   * Panel chips that represent how this scales.
   * @returns {Teriock.Display.DisplayChip[]}
   */
  get _scalingChips() {
    const icons = TERIOCK.DISPLAY.icons.manifest;
    return [
      {
        icon: icons.ui.level,
        label: _loc("TERIOCK.ACTOR.SCALED.lvl", { number: this.scaling.lvl }),
        tooltip: "TERIOCK.ABILITY.BasicInformation",
      },
      this.scaling.basis === "br"
      && {
        icon: icons.species.br,
        label: _loc("TERIOCK.ACTOR.SCALED.br", { number: this.scaling.br }),
        tooltip: "TERIOCK.ABILITY.BasicInformation",
      },
      {
        icon: icons.species.size,
        label: _loc("TERIOCK.ACTOR.SCALED.size", { number: this.size.value }),
        tooltip: "TERIOCK.ABILITY.BasicInformation",
      },
    ].filter(Boolean);
  }

  /** @inheritDoc */
  get embedParts() {
    return Object.assign(super.embedParts, {
      makeTooltip: this.parent.isViewer,
      subtitle: this.parent.typeLabel,
      text: dotJoin(this._scalingChips.map(c => c.label)),
    });
  }

  /** @inheritDoc */
  getEmbedContextMenuEntries(options) {
    return [...super.getEmbedContextMenuEntries(options), this._getPanelCardContextMenuEntry()];
  }

  /** @inheritDoc */
  async getPanelParts() {
    return Object.assign(await super.getPanelParts(), {
      chips: [...this._scalingChips, ...this._attributeChips, ...this._socialStatusChips, ...this._affiliationChips],
    });
  }

  /** @inheritDoc */
  getSystemRollData() {
    return this.getLocalRollData();
  }
}
