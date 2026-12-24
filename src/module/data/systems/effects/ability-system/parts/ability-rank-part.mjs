import { makeIcon } from "../../../../../utils/_module.mjs";

/**
 * Ability rank part.
 * @template {MixinBase} T
 * @param {T} Base
 */
export default function AbilityRankPart(Base) {
  /**
   * @mixin
   * @property {TeriockActiveEffect<"ability">} parent
   */
  class AbilityRankPart extends Base {
    /** @inheritDoc */
    get tagIcon() {
      if (this.parent.parent?.type === "rank") {
        if (this.parent.getFlag("teriock", "category") === "combat") {
          return {
            cssClass: "ability-category-tag-icon",
            icon: TERIOCK.DISPLAY.icons.manifest.rank.combatAbility,
            tooltip: "TERIOCK.ABILITY.Combat",
          };
        } else if (this.parent.getFlag("teriock", "category") === "support") {
          return {
            cssClass: "ability-category-tag-icon",
            icon: TERIOCK.DISPLAY.icons.manifest.rank.supportAbility,
            tooltip: "TERIOCK.ABILITY.Support",
          };
        }
      }
      return super.tagIcon;
    }

    /** @inheritDoc */
    getEmbedContextMenuEntries(options) {
      const editable = this.parent._checkEmbedEditable(options);
      const entries = super.getEmbedContextMenuEntries(options);
      const { relativeTo } = options;
      if (editable && relativeTo.type === "rank" && relativeTo.uuid === this.parent.parent?.uuid) {
        entries.push({
          group: "edit",
          icon: makeIcon(TERIOCK.DISPLAY.icons.manifest.rank.combatAbility, "contextMenu"),
          label: _loc("TERIOCK.ABILITY.SetCombatCategory"),
          visible: this.parent.getFlag("teriock", "category") !== "combat",
          onClick: async () => await this.parent.setFlag("teriock", "category", "combat"),
        });
        entries.push({
          group: "edit",
          icon: makeIcon(TERIOCK.DISPLAY.icons.manifest.rank.supportAbility, "contextMenu"),
          label: _loc("TERIOCK.ABILITY.SetSupportCategory"),
          visible: this.parent.getFlag("teriock", "category") !== "support",
          onClick: async () => await this.parent.setFlag("teriock", "category", "support"),
        });
        entries.push({
          group: "edit",
          icon: makeIcon(TERIOCK.DISPLAY.icons.manifest.ui.unset, "contextMenu"),
          label: _loc("TERIOCK.ABILITY.UnsetCategory"),
          visible: Boolean(this.parent.getFlag("teriock", "category")),
          onClick: async () => await this.parent.unsetFlag("teriock", "category"),
        });
      }
      return entries;
    }

    /** @inheritDoc */
    getLocalRollData() {
      const data = super.getLocalRollData();
      if (this.parent.parent?.type === "rank") {
        const rank = /** @type {TeriockItem<"rank">} */ this.parent.parent;
        data[`rank.archetype.${rank.system.archetype}`] = 1;
        data[`rank.class.${rank.system.class}`] = 1;
        data["rank.number"] = rank.system.number;
      }
      return data;
    }
  }

  return AbilityRankPart;
}
