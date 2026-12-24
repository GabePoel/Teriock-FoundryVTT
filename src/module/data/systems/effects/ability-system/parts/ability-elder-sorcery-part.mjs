/**
 * Ability Elder Sorcery part.
 *
 * Relevant wiki pages:
 * - [Elder Sorcery](https://wiki.teriock.com/index.php/Core:Elder_Sorcery)
 *
 * @template {MixinBase} T
 * @param {T} Base
 */
export default function AbilityElderSorceryPart(Base) {
  /**
   * @mixin
   * @property {TeriockActiveEffect<"ability">} parent
   */
  class AbilityElderSorceryPart extends Base {
    /** @inheritDoc */
    get _metaphysicsChips() {
      const chips = super._metaphysicsChips;
      if (this.warded) {
        chips.push({
          icon: TERIOCK.DISPLAY.icons.manifest.ability.effectType,
          label: "TERIOCK.ATTACK.FIELDS.warded.label",
          tooltip: "TERIOCK.METAPHYSICS.FIELDS.effectTypes.label",
        });
      }
      return chips;
    }

    /**
     * CSS class for this ability's elements.
     * @returns {string}
     */
    get elementClass() {
      if (this.elements.size !== 1) { return "es-multi"; }
      return `es-${this.elements.first()}`;
    }

    /** @inheritDoc */
    async _preCreate(data, options, user) {
      const yes = await super._preCreate(data, options, user);
      if (yes === false) { return false; }

      if (this.parent.master?.type !== "sorcery") { return; }
      if (foundry.utils.hasProperty(this.parent._source, "flags._teriock.sup")) { return; }
      this.parent.updateSource(
        foundry.utils.mergeObject({
          system: { effectTypes: ["magical"], kind: "wondrous", provisions: ["elderSorcery", "rotator", "spell"] },
        }, data),
      );
    }

    /** @inheritDoc */
    getLocalRollData() {
      return Object.assign(super.getLocalRollData(), { es: Number(this.provisions.has("elderSorcery")) });
    }
  }

  return AbilityElderSorceryPart;
}
