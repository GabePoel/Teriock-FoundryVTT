import { ExtendedSetField } from "../../../../../fields/_module.mjs";

const { fields } = foundry.data;

/**
 * Ability flags part.
 *
 * Relevant wiki pages:
 * - [Guildmaster abilities](https://wiki.teriock.com/index.php/Category:Guildmaster_abilities)
 * - [Invoke](https://wiki.teriock.com/index.php/Keyword:Invoke)
 * - [Ritual delivery abilities](https://wiki.teriock.com/index.php/Category:Ritual_delivery_abilities)
 * - [Rotator abilities](https://wiki.teriock.com/index.php/Category:Rotator_abilities)
 * - [Skills](https://wiki.teriock.com/index.php/Category:Skills)
 * - [Spells](https://wiki.teriock.com/index.php/Category:Spells)
 * - [Standard Abilities](https://wiki.teriock.com/index.php/Core:Standard_Abilities)
 * - [Sustained](https://wiki.teriock.com/index.php/Core:Sustained)
 *
 * @template {MixinBase} T
 * @param {T} Base
 */
export default function AbilityInfoPart(Base) {
  /**
   * @mixin
   * @implements {Teriock.Models.AbilityFlagsPartData}
   */
  class AbilityInfoPart extends /** @type {InitializedDataModel<T, Teriock.Models.AbilityFlagsPartData>} */ (Base) {
    /** @inheritDoc */
    static defineSchema() {
      return Object.assign(super.defineSchema(), {
        provisions: new ExtendedSetField(new fields.StringField({ choices: TERIOCK.CONFIG.ability.provisions }), {
          columns: 3,
          inputType: "checkboxes",
        }),
      });
    }

    /** @inheritDoc */
    static migrateData(source, options) {
      if ((source.lore || source.provisions?.includes("lore")) && !options?.partial) {
        source.effectTypes = [...new Set([...(source.effectTypes ?? []), "lore"])];
        source.provisions = (source.provisions ?? []).filter(k => k !== "lore");
        delete source.lore;
      }
      const keys = Object.keys(TERIOCK.CONFIG.ability.provisions).filter(k => typeof source[k] === "boolean");
      if (keys.length && !options?.partial) {
        source.provisions = [...new Set([...(source.provisions ?? []), ...keys.filter(k => source[k])])];
        for (const k of keys) { delete source[k]; }
      }
      return super.migrateData(source, options);
    }

    /**
     * A bar for each provision.
     * @returns {Teriock.Panels.PanelBar[]}
     */
    get _provisionBars() {
      const p = this.provisions;
      const labels = {
        ...TERIOCK.CONFIG.ability.provisions,
        conjured: "TERIOCK.COMMON.Conjured",
        semblant: "TERIOCK.COMMON.Semblant",
      };
      // no sort
      const shown = {
        basic: p.has("basic"),
        sustained: p.has("sustained"),
        standard: p.has("standard") && !p.has("skill") && !p.has("spell"),
        semblant: p.has("standard") && p.has("skill"),
        skill: p.has("skill"),
        conjured: this.conjured,
        spell: p.has("spell"),
        invoked: p.has("invoked"),
        ritual: p.has("ritual"),
        rotator: p.has("rotator"),
        guildmaster: p.has("guildmaster"),
        heightenable: p.has("heightenable"),
      };
      return Object.keys(shown).filter(k => shown[k]).map(k => ({
        icon: TERIOCK.DISPLAY.icons.manifest.provision[k],
        label: _loc("TERIOCK.COMMON.Provisions"),
        wrappers: [_loc(labels[k])],
      }));
    }

    /**
     * If this is a conjured spell.
     *
     * Relevant wiki pages:
     * - [Conjured](https://wiki.teriock.com/index.php/Keyword:Conjured)
     *
     * @returns {boolean}
     */
    get conjured() {
      return this.provisions.has("spell") && (this.provisions.has("standard") || !this.provisions.has("elderSorcery"));
    }

    /**
     * If this is a true basic ability.
     * @returns {boolean}
     */
    get isBasic() {
      return this.provisions.has("basic") && this.parent.parent?.identifier === "power:basic-abilities";
    }

    /** @inheritDoc */
    getLocalRollData() {
      return Object.assign(super.getLocalRollData(), {
        ...Object.fromEntries(
          Object.keys(TERIOCK.CONFIG.ability.provisions).map(k => [k, Number(this.provisions.has(k))]),
        ),
        conjured: Number(this.conjured),
        warded: Number(this.warded),
      });
    }

    /** @inheritDoc */
    prepareBaseData() {
      const p = this.provisions;
      if ((p.has("spell") || (p.has("elderSorcery") && this.hasSection("elderSorcery"))) && !this.elements.size) {
        this.elements.add("celestial");
      }
      super.prepareBaseData();
    }

    /** @inheritDoc */
    prepareDerivedData() {
      super.prepareDerivedData();
      if (this.hasSection("heightened")) { this.provisions.add("heightenable"); }
    }
  }

  return AbilityInfoPart;
}
