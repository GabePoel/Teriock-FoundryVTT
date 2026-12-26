import { getName, mergeMetadata } from "../../../../utils/_module.mjs";
import { SlugField } from "../../../fields/_module.mjs";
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
  get chips() {
    const actor = fromUuidSync(this.actorUuid);
    const icons = TERIOCK.DISPLAY.icons.manifest;
    const [kindChip, ...chips] = super.chips;
    return [
      kindChip,
      actor && { icon: icons.familiar.actor, label: actor.name, tooltip: "TERIOCK.FAMILIAR.FIELDS.actorUuid.label" },
      this.creatureType
      && {
        icon: icons.document.creature,
        label: getName(`creature:${this.creatureType}`),
        tooltip: "TERIOCK.FAMILIAR.FIELDS.creatureType.label",
      },
      ...chips,
    ].filter(Boolean);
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
