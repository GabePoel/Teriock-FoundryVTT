import { makeIcon, mergeMetadata } from "../../../../utils/_module.mjs";

const { fields } = foundry.data;

/**
 * @template {MixinBase} T
 * @param {T} Base
 */
export default function RevealableSystemMixin(Base) {
  /**
   * @mixin
   * @implements {Teriock.Models.RevealableSystemData}
   */
  class RevealableSystem extends /** @type {InitializedDataModel<T, Teriock.Models.RevealableSystemData>} */ (Base) {
    /** @inheritDoc */
    static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.SYSTEMS.Revealable"];

    /** @inheritDoc */
    static metadata = mergeMetadata(super.metadata, {
      preserveOnRefresh: ["system.revealed", ...super.metadata.preserveOnRefresh],
      tags: { revealable: true },
    });

    /** @inheritDoc */
    static defineSchema() {
      return Object.assign(super.defineSchema(), {
        revealed: new fields.BooleanField({ initial: true, nullable: false, required: true }),
      });
    }

    /** @inheritDoc */
    get _displayInputs() {
      const inputs = super._displayInputs;
      return game.user.isGM ? [...inputs, { fieldset: "status", path: "system.revealed" }] : inputs;
    }

    /** @inheritDoc */
    get _nameTags() {
      const tags = super._nameTags;
      if (!this.revealed) { tags.unshift(_loc("TERIOCK.SYSTEMS.Revealable.NAME.unrevealed")); }
      return tags;
    }

    /** @inheritDoc */
    getEmbedContextMenuEntries(doc) {
      return [...super.getEmbedContextMenuEntries(doc), {
        group: "reveal",
        icon: makeIcon(TERIOCK.DISPLAY.icons.manifest.ui.show, "contextMenu"),
        label: _loc("TERIOCK.SYSTEMS.Revealable.MENU.reveal"),
        visible: !this.revealed && game.user.isGM && doc?.sheet?.isEditable,
        onClick: async () => this.parent.update({ "system.revealed": true }),
      }, {
        group: "reveal",
        icon: makeIcon(TERIOCK.DISPLAY.icons.manifest.ui.hide, "contextMenu"),
        label: _loc("TERIOCK.SYSTEMS.Revealable.MENU.unreveal"),
        visible: this.revealed && game.user.isGM && doc?.sheet?.isEditable,
        onClick: async () => this.parent.update({ "system.revealed": false }),
      }];
    }

    /** @inheritDoc */
    getLocalRollData() {
      return Object.assign(super.getLocalRollData(), { revealed: Number(this.revealed) });
    }

    /** @inheritDoc */
    prepareDerivedData() {
      super.prepareDerivedData();
      if (this.parent.elder && this.parent.elder?.metadata?.tags?.revealable) {
        this.revealed &&= this.parent.elder?.system.revealed;
      }
    }
  }

  return RevealableSystem;
}
