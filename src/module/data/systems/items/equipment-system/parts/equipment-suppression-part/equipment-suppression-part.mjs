import { makeIcon } from "../../../../../../utils/_module.mjs";

const { fields } = foundry.data;

/**
 * Equipment data model mixin that handles shattering and dampening.
 *
 * Relevant wiki pages:
 * - [Dampened](https://wiki.teriock.com/index.php/Property:Dampened)
 * - [Destroyed](https://wiki.teriock.com/index.php/Property:Destroyed)
 * - [Shattered](https://wiki.teriock.com/index.php/Property:Shattered)
 *
 * @template {MixinBase} T
 * @param {T} Base
 */
export default function EquipmentSuppressionPart(Base) {
  /**
   * @mixin
   * @implements {Teriock.Models.EquipmentSuppressionPartData}
   * @property {TeriockItem<"equipment">} parent
   */
  class EquipmentSuppressionPart
    extends /** @type {InitializedDataModel<T, Teriock.Models.EquipmentSuppressionPartData>} */ (Base)
  {
    /** @inheritDoc */
    static defineSchema() {
      return Object.assign(super.defineSchema(), {
        dampened: new fields.BooleanField({ persisted: false }),
        destroyed: new fields.BooleanField({ persisted: false }),
        shattered: new fields.BooleanField({ persisted: false }),
        stashed: new fields.BooleanField({ initial: false }),
      });
    }

    /** @inheritDoc */
    get _displayInputs() {
      return [...super._displayInputs, { fieldset: "equipment", path: "system.stashed" }];
    }

    /** @inheritDoc */
    get _embedIcons() {
      return [super._embedIcons.find(i => i.action?.toLowerCase().includes("attuned")), {
        action: "toggleDampenedDoc",
        icon: this.dampened
          ? TERIOCK.DISPLAY.icons.manifest.equipment.dampen
          : TERIOCK.DISPLAY.icons.manifest.equipment.undampen,
        tooltip: this.dampened
          ? _loc("TERIOCK.SYSTEMS.Equipment.FIELDS.dampened.label")
          : _loc("TERIOCK.SYSTEMS.Equipment.EMBED.undampened"),
        visible: this.parent.isEditable,
        onClick: async () => {
          if (this.dampened) { await this.undampen(); }
          else { await this.dampen(); }
        },
      }, {
        action: "toggleShatteredDoc",
        icon: this.shattered
          ? TERIOCK.DISPLAY.icons.manifest.break.shatter
          : TERIOCK.DISPLAY.icons.manifest.break.repair,
        tooltip: this.shattered
          ? _loc("TERIOCK.TERMS.Properties.shattered")
          : _loc("TERIOCK.SYSTEMS.Equipment.EMBED.unshatterd"),
        visible: this.parent.isEditable,
        onClick: async () => {
          if (this.shattered) { await this.repair(); }
          else { await this.shatter(); }
        },
      }, ...super._embedIcons.filter(i => !i.action?.toLowerCase().includes("attuned"))];
    }

    /** @inheritDoc */
    get _nameTags() {
      const tags = super._nameTags;
      if (this.stashed) { tags.push(_loc("TERIOCK.SYSTEMS.Equipment.FIELDS.stashed.label")); }
      return tags;
    }

    /** @inheritDoc */
    get embedParts() {
      return Object.assign(super.embedParts, { shattered: this.shattered });
    }

    /** @inheritDoc */
    _getTipSuppressions() {
      return Object.assign(super._getTipSuppressions(), {
        destroyed: this._isSuppressedDestroyed.bind(this),
        stashed: this._isSuppressedStashed.bind(this),
        unequipped: this._isSuppressedUnequipped.bind(this),
      });
    }

    /**
     * If this is suppressed due to being destroyed.
     * @returns {boolean}
     */
    _isSuppressedDestroyed() {
      return this.destroyed;
    }

    /**
     * If this is suppressed due to being stashed.
     * @returns {boolean}
     */
    _isSuppressedStashed() {
      return this.stashed;
    }

    /**
     * If this is suppressed due to not being equipped.
     * @returns {boolean}
     */
    _isSuppressedUnequipped() {
      return !this.equipped;
    }

    /**
     * Dampen this equipment.
     *
     * Relevant wiki pages:
     * - [Dampened](https://wiki.teriock.com/index.php/Property:Dampened)
     *
     * @returns {Promise<void>}
     */
    async dampen() {
      await this.parent.fireTrigger("dampen");
      await this.parent.toggleChild("property:dampened", { active: true });
    }

    /**
     * Destroy this equipment.
     *
     * Relevant wiki pages:
     * - [Destroyed](https://wiki.teriock.com/index.php/Property:Destroyed)
     *
     * @returns {Promise<void>}
     */
    async destroy() {
      await this.parent.fireTrigger("destroy");
      await this.parent.toggleChild("property:destroyed", { active: true });
    }

    /** @inheritDoc */
    getEmbedContextMenuEntries(doc) {
      return [...super.getEmbedContextMenuEntries(doc), {
        group: "control",
        icon: makeIcon(TERIOCK.DISPLAY.icons.manifest.break.shatter, "contextMenu"),
        label: _loc("TERIOCK.SYSTEMS.Equipment.MENU.shatter"),
        onClick: this.shatter.bind(this),
        visible: !this.shattered && this.parent._checkValidEditorDocument(doc, { self: false }),
      }, {
        group: "control",
        icon: makeIcon(TERIOCK.DISPLAY.icons.manifest.break.repair, "contextMenu"),
        label: _loc("TERIOCK.SYSTEMS.Equipment.MENU.repair"),
        onClick: this.repair.bind(this),
        visible: this.shattered && this.parent._checkValidEditorDocument(doc, { self: false }),
      }, {
        group: "control",
        icon: makeIcon(TERIOCK.DISPLAY.icons.manifest.break.destroy, "contextMenu"),
        label: _loc("TERIOCK.SYSTEMS.Equipment.MENU.destroy"),
        onClick: this.destroy.bind(this),
        visible: !this.destroyed && this.parent._checkValidEditorDocument(doc, { self: false }),
      }, {
        group: "control",
        icon: makeIcon(TERIOCK.DISPLAY.icons.manifest.break.reforge, "contextMenu"),
        label: _loc("TERIOCK.SYSTEMS.Equipment.MENU.reforge"),
        onClick: this.reforge.bind(this),
        visible: this.destroyed && this.parent._checkValidEditorDocument(doc, { self: false }),
      }, {
        group: "control",
        icon: makeIcon(TERIOCK.DISPLAY.icons.manifest.equipment.dampen, "contextMenu"),
        label: _loc("TERIOCK.SYSTEMS.Equipment.MENU.dampen"),
        onClick: this.dampen.bind(this),
        visible: !this.dampened && this.parent._checkValidEditorDocument(doc, { self: false }),
      }, {
        group: "control",
        icon: makeIcon(TERIOCK.DISPLAY.icons.manifest.equipment.undampen, "contextMenu"),
        label: _loc("TERIOCK.SYSTEMS.Equipment.MENU.undampen"),
        onClick: this.undampen.bind(this),
        visible: this.dampened && this.parent._checkValidEditorDocument(doc, { self: false }),
      }, {
        group: "control",
        icon: makeIcon(TERIOCK.DISPLAY.icons.manifest.equipment.stash, "contextMenu"),
        label: _loc("TERIOCK.SYSTEMS.Equipment.MENU.stash"),
        onClick: this.stash.bind(this),
        visible: !this.stashed && this.actor && this.parent._checkValidEditorDocument(doc, { self: false }),
      }, {
        group: "control",
        icon: makeIcon(TERIOCK.DISPLAY.icons.manifest.equipment.unstash, "contextMenu"),
        label: _loc("TERIOCK.SYSTEMS.Equipment.MENU.unstash"),
        onClick: this.unstash.bind(this),
        visible: this.stashed && this.actor && this.parent._checkValidEditorDocument(doc, { self: false }),
      }];
    }

    /** @inheritDoc */
    getLocalRollData() {
      return Object.assign(super.getLocalRollData(), {
        dampened: Number(this.dampened),
        destroyed: Number(this.destroyed),
        shattered: Number(this.shattered),
        stashed: Number(this.stashed),
      });
    }

    /**
     * Reforge this equipment.
     *
     * Relevant wiki pages:
     * - [Destroyed](https://wiki.teriock.com/index.php/Property:Destroyed)
     *
     * @returns {Promise<void>}
     */
    async reforge() {
      await this.parent.toggleChild("property:destroyed", { active: false });
      await this.parent.fireTrigger("reforge");
    }

    /**
     * Repair this equipment.
     *
     * Relevant wiki pages:
     * - [Shattered](https://wiki.teriock.com/index.php/Property:Shattered)
     *
     * @returns {Promise<void>}
     */
    async repair() {
      await this.parent.toggleChild("property:shattered", { active: false });
      await this.parent.fireTrigger("repair");
    }

    /**
     * Shatter this equipment.
     *
     * Relevant wiki pages:
     * - [Shattered](https://wiki.teriock.com/index.php/Property:Shattered)
     *
     * @returns {Promise<void>}
     */
    async shatter() {
      await this.parent.fireTrigger("shatter");
      await this.parent.toggleChild("property:shattered", { active: true });
    }

    /**
     * Stash this equipment. This puts the equipment away and makes it not count towards weight limits.
     * @returns {Promise<void>}
     */
    async stash() {
      await this.parent.update({ "system.stashed": true });
    }

    /**
     * Undampen this equipment.
     *
     * Relevant wiki pages:
     * - [Dampened](https://wiki.teriock.com/index.php/Property:Dampened)
     *
     * @returns {Promise<void>}
     */
    async undampen() {
      await this.parent.toggleChild("property:dampened", { active: false });
      await this.parent.fireTrigger("undampen");
    }

    /**
     * Unstash this equipment.
     * @returns {Promise<void>}
     */
    async unstash() {
      await this.parent.update({ "system.stashed": false });
    }
  }

  return EquipmentSuppressionPart;
}
