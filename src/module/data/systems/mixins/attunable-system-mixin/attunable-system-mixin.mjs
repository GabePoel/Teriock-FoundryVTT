import { BaseRoll } from "../../../../dice/rolls/_module.mjs";
import { makeIcon, mergeMetadata } from "../../../../utils/_module.mjs";
import { FormulaField } from "../../../fields/_module.mjs";

const { fields } = foundry.data;

/**
 * @template {MixinBase} T
 * @param {T} Base
 */
export default function AttunableSystemMixin(Base) {
  /**
   * @mixin
   * @implements {Teriock.Models.AttunableSystemData}
   */
  class AttunableSystem extends /** @type {InitializedDataModel<T, Teriock.Models.AttunableSystemData>} */ (Base) {
    /** @inheritDoc */
    static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.SYSTEMS.Attunable"];

    /** @inheritDoc */
    static metadata = mergeMetadata(super.metadata, { tags: { attunable: true } });

    /**
     * Whether this type needs attunement by default.
     * @returns {boolean}
     */
    static get _initialNeedsAttunement() {
      return true;
    }

    /** @inheritDoc */
    static defineSchema() {
      return Object.assign(super.defineSchema(), {
        needsAttunement: new fields.BooleanField({ initial: this._initialNeedsAttunement }),
        tier: new fields.SchemaField({
          raw: new FormulaField({ deterministic: true, initial: "", placeholder: "0" }),
          value: new fields.NumberField({ integer: true, min: 0, persisted: false, placeholder: "0" }),
        }, { info: "core:presence" }),
      });
    }

    /**
     * Attunable panel bar.
     * @returns {Teriock.Panels.PanelBar}
     */
    get _attunableBar() {
      return {
        icon: TERIOCK.DISPLAY.icons.manifest.attunable.tier,
        info: "core:presence",
        label: _loc("TERIOCK.SYSTEMS.Attunable.FIELDS.tier.raw.label"),
        wrappers: this._attunableWrappers,
      };
    }

    /**
     * Attunable tags.
     * @returns {Teriock.Display.DisplayTag[]}
     */
    get _attunableTags() {
      const key = this.needsAttunement.toString();
      const tags = [{ label: `TERIOCK.SYSTEMS.Attunable.FIELDS.needsAttunement.${key}` }];
      if (this.isAttuned) { tags.push({ label: "TERIOCK.SYSTEMS.Attunement.USAGE.attuned" }); }
      return tags.map(t => {
        return { label: t.label, tooltip: "TYPES.ActiveEffect.attunement" };
      });
    }

    /**
     * Attunable wrappers.
     * @returns {string[]}
     */
    get _attunableWrappers() {
      const wrappers = [];
      if (this._shouldShowTierWrapper) {
        wrappers.push(_loc("TERIOCK.SYSTEMS.Attunable.PANELS.tier", { value: this.tier.raw }));
      }
      return wrappers;
    }

    /** @inheritDoc */
    get _displayInputs() {
      return [...super._displayInputs, ...this._displayInputsAttunable];
    }

    /**
     * Attunable display inputs.
     * @returns {Teriock.Display.DisplayField[]}
     */
    get _displayInputsAttunable() {
      return ["system.tier.raw", "system.needsAttunement"].map(path => ({ fieldset: "attunement", path }));
    }

    /** @inheritDoc */
    get _embedIcons() {
      return [{
        action: "toggleAttunedDoc",
        icon: this.isAttuned
          ? TERIOCK.DISPLAY.icons.manifest.attunable.attune
          : TERIOCK.DISPLAY.icons.manifest.attunable.deattune,
        tooltip: this.isAttuned
          ? _loc("TERIOCK.SYSTEMS.Attunement.USAGE.attuned")
          : _loc("TERIOCK.SYSTEMS.Attunement.USAGE.deattuned"),
        visible: this.parent.isEditable && Boolean(this.actor?.metadata.childTypes.includes("attunement")),
        onClick: async () => {
          if (this.isAttuned) { await this.deattune(); }
          else { await this.attune(); }
        },
      }, ...super._embedIcons];
    }

    /**
     * Whether to show the tier wrapper.
     * @returns {boolean}
     */
    get _shouldShowTierWrapper() {
      return FormulaField.exists(this.tier.raw);
    }

    /**
     * Gets the current attunement data for this item.
     * @returns {TeriockActiveEffect<"attunement">|null} The attunement data or null if not attuned.
     */
    get attunement() {
      return this.actor?.previewedTypes.attunement.find(a => a.system.target?.uuid === this.parent.uuid) ?? null;
    }

    /**
     * Checks if the item is currently attuned.
     * @returns {boolean} True if the item is attuned, false otherwise.
     */
    get isAttuned() {
      return Boolean(this.attunement);
    }

    /** @inheritDoc */
    _onUpdate(changed, options, userId) {
      super._onUpdate(changed, options, userId);
      if (this.parent.checkEditor(userId) && foundry.utils.hasProperty(changed, "system.tier")) {
        if (this.attunement) { this.attunement.update({ "system.tier": this.tier.value }); }
      }
    }

    /**
     * Attunes the item to the current character.
     *
     * Relevant wiki pages:
     * - [Attune](https://wiki.teriock.com/index.php/Ability:Attune)
     *
     * @returns {Promise<TeriockActiveEffect<"attunement"> | null>} Promise that resolves to the attunement effect or null.
     */
    async attune() {
      let attunement = this.attunement;
      if (attunement) { return attunement; }
      const attunementData = {
        changes: [{ key: "system.attunements", phase: "initial", priority: 10, type: "add", value: this.parent._id }],
        img: this.parent.img,
        name: _loc("TERIOCK.SYSTEMS.Attunable.USAGE.Attune.defaultName", { name: this.parent.name }),
        system: { inheritTier: true, kind: this.parent.type, target: this.parent._id, tier: this.tier.value },
        type: "attunement",
      };
      if (!this.actor?.metadata.childTypes.includes("attunement")) { return null; }
      const enoughPresence = this.tier.value <= this.actor.system.presence.max - this.actor.system.presence.value;
      [attunement] = await this.actor.createEmbeddedDocuments("ActiveEffect", [attunementData]);
      if (attunement) { await this.parent.fireTrigger("attune"); }
      const options = { format: { name: this.parent.fullName }, localize: true };
      if (enoughPresence) { ui.notifications.success("TERIOCK.SYSTEMS.Attunable.USAGE.Attune.success", options); }
      else { ui.notifications.warn("TERIOCK.SYSTEMS.Attunable.USAGE.Attune.notEnoughPresence", options); }
      await this.parent.render();
      return attunement;
    }

    /**
     * Removes attunement from the item.
     *
     * Relevant wiki pages:
     * - [Deattune](https://wiki.teriock.com/index.php/Ability:Deattune)
     *
     * @returns {Promise<void>}
     */
    async deattune() {
      if (this.attunement) {
        await this.parent.fireTrigger("deattune");
        await this.attunement.delete();
        ui.notifications.success("TERIOCK.SYSTEMS.Attunable.USAGE.Deattune.success", {
          format: { name: this.parent.fullName },
          localize: true,
        });
        await this.parent?.render();
      }
    }

    /** @inheritDoc */
    getEmbedContextMenuEntries(doc) {
      return [...super.getEmbedContextMenuEntries(doc), {
        group: "control",
        icon: makeIcon(TERIOCK.DISPLAY.icons.manifest.attunable.attune, "contextMenu"),
        label: _loc("TERIOCK.SYSTEMS.Attunable.MENU.attune"),
        onClick: this.attune.bind(this),
        visible: !this.isAttuned && this.actor && this.parent._checkValidEditorDocument(doc, { self: false }),
      }, {
        group: "control",
        icon: makeIcon(TERIOCK.DISPLAY.icons.manifest.attunable.deattune, "contextMenu"),
        label: _loc("TERIOCK.SYSTEMS.Attunable.MENU.deattune"),
        onClick: this.deattune.bind(this),
        visible: this.isAttuned && this.actor && this.parent._checkValidEditorDocument(doc, { self: false }),
      }];
    }

    /** @inheritDoc */
    getLocalRollData() {
      return Object.assign(super.getLocalRollData(), { attuned: Number(this.isAttuned), tier: this.tier.value || 0 });
    }

    /** @inheritDoc */
    prepareDerivedData() {
      super.prepareDerivedData();
      this.tier.value = Math.max(0, Math.floor(BaseRoll.minValue(this.tier.raw || "0", this.getRollData())));
    }
  }

  return AttunableSystem;
}
