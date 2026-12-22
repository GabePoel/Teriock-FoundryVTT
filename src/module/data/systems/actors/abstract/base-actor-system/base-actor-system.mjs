import { dotJoin, mergeMetadata, mixClasses } from "../../../../../utils/_module.mjs";
import { documentSettingsModels } from "../../../../models/settings-models/_module.mjs";
import { Panel } from "../../../../pseudo-documents/_module.mjs";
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
   * Labeled tags that represent this actor's attributes.
   * @returns {Teriock.Display.DisplayTag[]}
   */
  get _attributeTags() {
    return Object.entries(TERIOCK.CONFIG.attribute).map(([k, v]) => ({
      icon: v.icon,
      label: `${this.attributes[k].score} ${v.abbreviation}`,
    }));
  }

  /**
   * Labeled tags that represent how this scales.
   * @returns {Teriock.Display.DisplayTag[]}
   */
  get _scalingTags() {
    const icons = TERIOCK.DISPLAY.icons.manifest;
    return [{ icon: icons.ui.level, label: _loc("TERIOCK.ACTOR.SCALED.lvl", { number: this.scaling.lvl }) }, {
      icon: icons.species.br,
      label: _loc("TERIOCK.ACTOR.SCALED.br", { number: this.scaling.br }),
    }, { icon: icons.species.size, label: _loc("TERIOCK.ACTOR.SCALED.size", { number: this.size.value }) }];
  }

  /** @inheritDoc */
  get embedParts() {
    return Object.assign(super.embedParts, {
      makeTooltip: this.parent.isViewer,
      subtitle: this.parent.typeLabel,
      text: dotJoin(Panel.simplifyTags(this._scalingTags)),
    });
  }

  /** @inheritDoc */
  getEmbedContextMenuEntries(doc) {
    return [...super.getEmbedContextMenuEntries(doc), this._getPanelCardContextMenuEntry()];
  }

  /** @inheritDoc */
  async getPanelParts() {
    return Object.assign(await super.getPanelParts(), {
      chips: [
        ...Panel.toChips(TERIOCK.DISPLAY.icons.manifest.ui.info, "TERIOCK.ABILITY.BasicInformation", this._scalingTags),
        ...Panel.toChips(
          TERIOCK.DISPLAY.icons.manifest.interaction.feat,
          "TERIOCK.ATTRIBUTE.Attributes",
          this._attributeTags,
        ),
        ...Panel.toChips(
          TERIOCK.DISPLAY.icons.manifest.socialStatus.level,
          "TERIOCK.SOCIAL_STATUS.FIELDS.socialStatus.label",
          [TERIOCK.CONFIG.socialStatus.levels[this.socialStatus]],
        ),
        ...this._affiliationChips,
      ],
    });
  }

  /** @inheritDoc */
  getSystemRollData() {
    return this.getLocalRollData();
  }
}
