import { getEnsureNoChildrenOperations, makeIcon, mergeMetadata } from "../../../../../../utils/_module.mjs";
import { equipmentTypeField } from "../../../../../fields/tools/builders.mjs";

const { fields } = foundry.data;

/**
 * Equipment data model mixin that handles equipping, gluing, and attunement.
 *
 * Relevant wiki pages:
 * - [Bearing](https://wiki.teriock.com/index.php/Keyword:Bearing)
 *
 * @template {MixinBase} T
 * @param {T} Base
 */
export default function EquipmentWieldingPart(Base) {
  /**
   * @mixin
   * @implements {Teriock.Models.EquipmentWieldingPartData}
   * @property {TeriockItem<"equipment">} parent
   */
  class EquipmentWieldingPart
    extends /** @type {InitializedDataModel<T, Teriock.Models.EquipmentWieldingPartData>} */ (Base)
  {
    /** @inheritDoc */
    static metadata = mergeMetadata(super.metadata, {
      preserveOnRefresh: ["system.equipped", ...super.metadata.preserveOnRefresh],
    });

    /** @inheritDoc */
    static defineSchema() {
      return Object.assign(super.defineSchema(), {
        ammunition: new fields.SchemaField({
          amount: new fields.NumberField({
            initial: 1,
            integer: true,
            nullable: false,
            placeholder: "1",
            required: true,
          }),
          enabled: new fields.BooleanField({ persisted: false }),
          type: equipmentTypeField(),
        }, { info: "property:ammunition" }),
        equipped: new fields.BooleanField({ initial: false }),
        glued: new fields.BooleanField({ persisted: false }),
        minStr: new fields.NumberField({
          info: "core:strength",
          initial: -3,
          integer: true,
          min: -3,
          nullable: false,
          placeholder: "-3",
          required: true,
        }),
      });
    }

    /** @inheritDoc */
    get _displayInputs() {
      const ammunition = this.ammunition.enabled ? ["system.ammunition.type", "system.ammunition.amount"] : [];
      return [
        ...super._displayInputs,
        { fieldset: "carrying", group: "load", path: "system.minStr" },
        ...ammunition.map(path => ({ fieldset: "ammunition", group: "consumption", path })),
      ];
    }

    /** @inheritDoc */
    get _embedIcons() {
      return [
        {
          action: "toggleGluedDoc",
          icon: this.glued
            ? TERIOCK.DISPLAY.icons.manifest.equipment.glue
            : TERIOCK.DISPLAY.icons.manifest.equipment.unglue,
          tooltip: this.glued ? "TERIOCK.EQUIPMENT.FIELDS.glued.label" : "TERIOCK.EQUIPMENT.Unglued",
          visible: this.parent.isEditable && this.actor && this.actor.type !== "inventory",
          onClick: async () => {
            if (this.glued) {await this.unglue();}
            else { await this.glue(); }
          },
        },
        ...super._embedIcons,
        {
          action: "toggleEquippedDoc",
          icon: this.equipped ? TERIOCK.DISPLAY.icons.manifest.ui.enabled : TERIOCK.DISPLAY.icons.manifest.ui.disabled,
          tooltip: this.equipped ? "TERIOCK.EQUIPMENT.FIELDS.equipped.label" : "TERIOCK.EQUIPMENT.Unequipped",
          visible: this.parent.isEditable,
          onClick: async () => {
            if (this.equipped) { await this.unequip(); }
            else { await this.equip(); }
          },
        },
      ];
    }

    /**
     * Checks if equipping is a valid operation.
     * @returns {boolean}
     */
    get canEquip() {
      return (!this.consumption.enabled || this.quantity.value >= 1) && this.actor && !this.equipped;
    }

    /**
     * Checks if unequipping is a valid operation.
     * @returns {boolean}
     */
    get canUnequip() {
      return (!this.consumption.enabled || this.quantity.value >= 1) && this.actor && this.equipped;
    }

    /**
     * The ammunition this uses by default.
     * @returns {TeriockItem<"equipment">|null}
     */
    get defaultAmmunition() {
      if (!this.ammunition.enabled) { return null; }
      const ammunition = this.actor?.previewedTypes.equipment.filter(e =>
        e !== this.parent && e.system.consumption.enabled && e.system.equipmentType === this.ammunition.type
      );
      return ammunition?.find(e => e.active) ?? ammunition?.[0] ?? null;
    }

    /** @inheritDoc */
    get embedParts() {
      return Object.assign(super.embedParts, { struck: !this.equipped });
    }

    /** @inheritDoc */
    async _preCreate(data, options, user) {
      const yes = await super._preCreate(data, options, user);
      if (yes === false) { return false; }
      
      // Newly added equipment is always equipped I guess.
      // TODO: Maybe this is a bad idea or should be a document behavior setting or something.
      if (this.actor) { this.updateSource({ equipped: true }); }
    }

    /**
     * Equip this equipment.
     * @returns {Promise<void>}
     */
    async equip() {
      await this.parent.update({ "system.equipped": true });
      await this.parent.fireTrigger("equip");
    }

    /** @inheritDoc */
    getEmbedContextMenuEntries(options) {
      const editable = this.parent._checkEmbedEditable(options);
      return [...super.getEmbedContextMenuEntries(options), {
        group: "control",
        icon: makeIcon(TERIOCK.DISPLAY.icons.manifest.ui.enable, "contextMenu"),
        label: _loc("TERIOCK.EQUIPMENT.Equip"),
        onClick: this.equip.bind(this),
        visible: this.canEquip && editable,
      }, {
        group: "control",
        icon: makeIcon(TERIOCK.DISPLAY.icons.manifest.ui.disable, "contextMenu"),
        label: _loc("TERIOCK.EQUIPMENT.Unequip"),
        onClick: this.unequip.bind(this),
        visible: this.canUnequip && editable,
      }, {
        group: "control",
        icon: makeIcon(TERIOCK.DISPLAY.icons.manifest.equipment.glue, "contextMenu"),
        label: _loc("TERIOCK.EQUIPMENT.Glue"),
        onClick: this.glue.bind(this),
        visible: !this.glued && this.actor && editable,
      }, {
        group: "control",
        icon: makeIcon(TERIOCK.DISPLAY.icons.manifest.equipment.unglue, "contextMenu"),
        label: _loc("TERIOCK.EQUIPMENT.Unglue"),
        onClick: this.unglue.bind(this),
        visible: this.glued && this.actor && editable,
      }];
    }

    /** @inheritDoc */
    getLocalRollData() {
      return Object.assign(super.getLocalRollData(), {
        equipped: Number(this.equipped),
        glued: Number(this.glued),
        "str.min": this.minStr,
      });
    }

    /**
     * Glue this equipment.
     * @returns {Promise<void>}
     */
    async glue() {
      await this.parent.toggleChild("property:glued", { active: true });
      await this.parent.fireTrigger("glue");
    }

    /** @inheritDoc */
    prepareBaseData() {
      super.prepareBaseData();
      if (!this.actor) {
        this.equipped = true;
        this.stashed = false;
      }
    }

    /** @inheritDoc */
    prepareDerivedData() {
      super.prepareDerivedData();
      if (this.consumption.enabled && this.quantity.value === 0) { this.equipped = false; }
    }

    /**
     * Unequip this equipment.
     * @returns {Promise<void>}
     */
    async unequip() {
      await this.parent.fireTrigger("unequip");
      await this.parent.update({ "system.equipped": false });
    }

    /**
     * Unglue this equipment.
     * @returns {Promise<void>}
     */
    async unglue() {
      await this.parent.fireTrigger("unglue");
      await foundry.documents.modifyBatch(
        await getEnsureNoChildrenOperations(this.parent, ["property:glued", "imbuement:glue-effect"]),
      );
    }
  }

  return EquipmentWieldingPart;
}
