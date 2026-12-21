import { getName, mergeMetadata } from "../../../../utils/_module.mjs";
import { SlugField } from "../../../fields/_module.mjs";
import { Panel } from "../../../pseudo-documents/_module.mjs";
import { ContractItemSystem } from "../abstract/_module.mjs";

const { fields } = foundry.data;

/**
 * Familiar-specific item data model.
 * @extends {ContractItemSystem}
 */
export default class FamiliarSystem extends ContractItemSystem {
  /** @inheritDoc */
  static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.FAMILIAR"];

  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, {
    icon: TERIOCK.DISPLAY.icons.manifest.document.familiar,
    img: TERIOCK.DISPLAY.thumbnails.manifest.document.familiar,
    importable: true,
    labelPlural: "TYPES.Item.familiars",
    type: "familiar",
  });

  /** @inheritDoc */
  static get executionClass() {
    return teriock.executions.child.FamiliarExecution;
  }

  /** @inheritDoc */
  static defineSchema() {
    return Object.assign(super.defineSchema(), {
      actorUuid: new fields.DocumentUUIDField({ type: "Actor" }),
      creatureType: new SlugField({ types: ["creature"] }),
    });
  }

  /** @inheritDoc */
  get _displayInputs() {
    return [...super._displayInputs, "system.actorUuid", "system.creatureType"];
  }

  /** @inheritDoc */
  get _panelChips() {
    return [
      ...Panel.toChips(TERIOCK.DISPLAY.icons.manifest.document.familiar, "TYPES.Item.familiar", [
        this.actorUuid
        && { icon: TERIOCK.DISPLAY.icons.manifest.familiar.actor, label: fromUuidSync(this.actorUuid)?.name },
        this.creatureType
        && { icon: TERIOCK.DISPLAY.icons.manifest.document.creature, label: getName(`creature:${this.creatureType}`) },
      ]),
      ...super._panelChips,
    ];
  }

  /** @inheritDoc */
  get embedParts() {
    const parts = super.embedParts;
    if (this.creatureType) { parts.subtitle = getName(`creature:${this.creatureType}`); }
    return parts;
  }

  /** @inheritDoc */
  async _preCreate(data, options, user) {
    const yes = await super._preCreate(data, options, user);
    if (yes === false) { return false; }

    this.parent.updateSource(
      foundry.utils.mergeObject({
        system: { elements: ["nature"], maxAv: 0, powerSources: ["magical", "primal", "spiritual"] },
      }, data),
    );
  }
}
