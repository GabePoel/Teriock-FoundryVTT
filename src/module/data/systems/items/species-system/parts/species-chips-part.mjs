/**
 * Species chips part.
 * @template {MixinBase} T
 * @param {T} Base
 */
export default function SpeciesChipsPart(Base) {
  /**
   * @mixin
   * @property {TeriockItem<"species">} parent
   */
  class SpeciesChipsPart extends Base {
    /** @inheritDoc */
    get chips() {
      const icons = TERIOCK.DISPLAY.icons.manifest.species;
      return [
        this._kindChip,
        ...this._statChips,
        { icon: icons.br, label: _loc("TERIOCK.SPECIES.BR", { value: this.br }), tooltip: this.schema.fields.br.label },
        this.lifespan.enabled && this.lifespan.adulthood
        && {
          icon: icons.adulthood,
          label: _loc("TERIOCK.SPECIES.LIFESPAN.adulthood", { value: this.lifespan.adulthood }),
          tooltip: "TERIOCK.SPECIES.FIELDS.lifespan.enabled.label",
        },
        this.lifespan.enabled && {
          icon: icons.lifespan,
          label: Number.isFinite(this.lifespan.max)
            ? _loc("TERIOCK.SPECIES.LIFESPAN.max", { value: this.lifespan.max })
            : "TERIOCK.SPECIES.LIFESPAN.infinite",
          tooltip: "TERIOCK.SPECIES.FIELDS.lifespan.enabled.label",
        },
        this.size.enabled
        && {
          icon: icons.size,
          label: _loc("TERIOCK.SPECIES.SIZE.value", { value: this.size.value }),
          tooltip: "TERIOCK.SPECIES.FIELDS.size.enabled.label",
        },
        ...(this.size.enabled && this.size.min && this.size.max
          ? [{
            icon: icons.minSize,
            label: _loc("TERIOCK.SPECIES.SIZE.min", { value: this.size.min }),
            tooltip: "TERIOCK.SPECIES.FIELDS.size.enabled.label",
          }, {
            icon: icons.maxSize,
            label: _loc("TERIOCK.SPECIES.SIZE.max", { value: this.size.max }),
            tooltip: "TERIOCK.SPECIES.FIELDS.size.enabled.label",
          }]
          : []),
        ...this._taxonomyChips,
        ...this._metaphysicsChips,
      ].filter(Boolean);
    }
  }

  return SpeciesChipsPart;
}
