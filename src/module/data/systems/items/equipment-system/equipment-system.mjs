import { dotJoin, fromIdentifier, getName, mergeMetadata, mixClasses } from "../../../../utils/_module.mjs";
import { equipmentTypeField } from "../../../fields/tools/builders.mjs";
import { documentSettingsModels } from "../../../models/_module.mjs";
import {
  AppearanceSystemMixin,
  ArmamentSystemMixin,
  AttunableSystemMixin,
  ConsumableSystemMixin,
  PriceSystemMixin,
} from "../../mixins/_module.mjs";
import { BaseItemSystem } from "../abstract/_module.mjs";
import {
  EquipmentIdentificationPart,
  EquipmentPanelPart,
  EquipmentStoragePart,
  EquipmentSuppressionPart,
  EquipmentWieldingPart,
} from "./parts/_module.mjs";

const { fields } = foundry.data;

/**
 * Equipment-specific item data model.
 *
 * Relevant wiki pages:
 * - [Equipment](https://wiki.teriock.com/index.php/Category:Equipment)
 *
 * @extends {BaseItemSystem}
 * @mixes AppearanceSystem
 * @mixes ArmamentSystem
 * @mixes AttunableSystem
 * @mixes ConsumableSystem
 * @mixes PriceSystem
 * @mixes EquipmentIdentificationPart
 * @mixes EquipmentPanelPart
 * @mixes EquipmentStoragePart
 * @mixes EquipmentSuppressionPart
 * @mixes EquipmentWieldingPart
 */
export default class EquipmentSystem
  extends mixClasses(
    BaseItemSystem,
    AppearanceSystemMixin,
    ArmamentSystemMixin,
    AttunableSystemMixin,
    ConsumableSystemMixin,
    PriceSystemMixin,
    EquipmentIdentificationPart,
    EquipmentPanelPart,
    EquipmentStoragePart,
    EquipmentSuppressionPart,
    EquipmentWieldingPart,
  )
{
  /** @inheritDoc */
  static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.SYSTEMS.Equipment"];

  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, {
    childTypes: ["equipment", ...super.metadata.childTypes],
    disabledPath: null,
    icon: TERIOCK.DISPLAY.icons.manifest.document.equipment,
    img: TERIOCK.DISPLAY.thumbnails.manifest.document.equipment,
    importable: true,
    initialKind: "mundane",
    kinds: _replace(TERIOCK.CONFIG.equipment.kind),
    preserveOnRefresh: ["system.identification", ...super.metadata.preserveOnRefresh],
    tags: { executable: true },
    type: "equipment",
  });

  /** @inheritDoc */
  static get executionClass() {
    return teriock.executions.child.EquipmentExecution;
  }

  /** @inheritDoc */
  static defineSchema() {
    return Object.assign(super.defineSchema(), {
      equipmentType: equipmentTypeField({ blank: true, initial: "", required: false }),
      settings: new fields.EmbeddedDataField(documentSettingsModels.equipment),
    });
  }

  /** @inheritDoc */
  static async importDocument(createOptions = {}) {
    return super.importDocument(createOptions, {
      globalIdentifiers: Array.from(game.teriock.identifiers.equipmentTypes.keys(), e => `equipment:${e}`),
      globalTypes: [],
    });
  }

  /** @inheritDoc */
  get _color() {
    if (this.storage.count.over || this.storage.weight.over) { return TERIOCK.DISPLAY.colors.palette.red; }
    if (!this.identification.read) { return TERIOCK.DISPLAY.colors.palette.grey; }
    return super._color;
  }

  /** @inheritDoc */
  get _displayTags() {
    return [...super._displayTags, ...this._identificationTags, ...this._attunableTags];
  }

  /** @inheritDoc */
  get _displayToggles() {
    return [{ path: "system.consumption.enabled", visible: !this.storage.enabled }, ...super._displayToggles];
  }

  /** @inheritDoc */
  get _refreshPromises() {
    const promises = super._refreshPromises;
    if (this.equipmentType) {
      promises.push(
        this._formatRefreshPromise(
          fromIdentifier(`equipment:${this.equipmentType}`),
          "TERIOCK.SYSTEMS.Equipment.FIELDS.equipmentType.label",
        ),
      );
    }
    return promises;
  }

  /** @inheritDoc */
  get embedParts() {
    const parts = super.embedParts;
    return Object.assign(parts, {
      subtitle: this.consumption.enabled
        ? parts.subtitle
        : this.equipmentType && getName(`equipment:${this.equipmentType}`),
      text: dotJoin([
        ...this._attunableWrappers,
        ...this._priceWrappers,
        _loc("TERIOCK.SYSTEMS.Equipment.PANELS.weight", { value: this.weight.total }),
        parts.text,
      ]),
    });
  }

  /** @inheritDoc */
  async _preCreate(data, options, user) {
    const yes = await super._preCreate(data, options, user);
    if (yes === false) { return false; }

    if (this.actor) { this.updateSource({ equipped: true }); }
  }

  /** @inheritDoc */
  getLocalRollData() {
    return Object.assign(super.getLocalRollData(), {
      ...(this.equipmentType
        && { [`equipment.${this.equipmentType}`]: 1, "equipment.type": getName(`equipment:${this.equipmentType}`) }),
    });
  }
}
