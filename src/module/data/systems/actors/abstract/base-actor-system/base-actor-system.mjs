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
  static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.SYSTEMS.BaseActor"];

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
   * Labeled tags that represent this actor's attributes.
   * @returns {string[]}
   */
  get _attributeTags() {
    return Object.entries(TERIOCK.CONFIG.attribute).map(([k, v]) => `${this.attributes[k].score} ${v.abbreviation}`);
  }

  /** @inheritDoc */
  get _displayToggles() {
    return [...super._displayToggles, "disabled"];
  }

  /**
   * Labeled tags that represent how this scales.
   * @returns {string[]}
   */
  get _scalingTags() {
    return [
      _loc("TERIOCK.SHEETS.Actor.SIDEBAR.Scaling.scaled.lvl", { number: this.scaling.lvl }),
      _loc("TERIOCK.SHEETS.Actor.SIDEBAR.Scaling.scaled.br", { number: this.scaling.br }),
      _loc("TERIOCK.SHEETS.Actor.SIDEBAR.Scaling.scaled.size", { number: this.size.value }),
    ];
  }

  /** @inheritDoc */
  get embedParts() {
    return Object.assign(super.embedParts, {
      makeTooltip: this.parent.isViewer,
      subtitle: this.parent.typeLabel,
      text: dotJoin(this._scalingTags),
    });
  }

  /** @inheritDoc */
  getEmbedContextMenuEntries(doc) {
    return [...super.getEmbedContextMenuEntries(doc), this._getPanelCardContextMenuEntry()];
  }

  /** @inheritDoc */
  async getPanelParts() {
    return Object.assign(await super.getPanelParts(), {
      bars: [{
        icon: TERIOCK.DISPLAY.icons.manifest.ui.info,
        label: _loc("TERIOCK.SYSTEMS.Ability.PANELS.info"),
        wrappers: this._scalingTags,
      }, {
        icon: TERIOCK.DISPLAY.icons.manifest.interaction.feat,
        label: _loc("TERIOCK.COMMON.Attributes"),
        wrappers: this._attributeTags,
      }, this._affiliationBar].filter(bar => bar.wrappers.length),
    });
  }

  /** @inheritDoc */
  getSystemRollData() {
    return this.getLocalRollData();
  }
}
