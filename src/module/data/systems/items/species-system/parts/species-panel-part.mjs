import { Panel } from "../../../../pseudo-documents/_module.mjs";

/**
 * Species panel part.
 * @template {MixinBase} T
 * @param {T} Base
 */
export default function SpeciesPanelPart(Base) {
  /**
   * @mixin
   * @property {TeriockItem<"species">} parent
   */
  class SpeciesPanelPart extends Base {
    /** @inheritDoc */
    async getPanelParts() {
      const icons = TERIOCK.DISPLAY.icons.manifest.species;
      const chips = this._withKindChip([
        ...this._statChips,
        {
          icon: icons.br,
          label: this.schema.fields.br.label,
          wrappers: [_loc("TERIOCK.SYSTEMS.Species.PANELS.br", { value: this.br })],
        },
        ...Panel.toChips(
          icons.lifespan,
          "TERIOCK.SYSTEMS.Species.FIELDS.lifespan.enabled.label",
          this.lifespan.enabled
            ? [
              this.lifespan.adulthood
                ? {
                  icon: icons.adulthood,
                  label: _loc("TERIOCK.SYSTEMS.Species.PANELS.lifespan.adulthood", { value: this.lifespan.adulthood }),
                }
                : "",
              Number.isFinite(this.lifespan.max)
                ? _loc("TERIOCK.SYSTEMS.Species.PANELS.lifespan.max", { value: this.lifespan.max })
                : _loc("TERIOCK.SYSTEMS.Species.PANELS.lifespan.infinite"),
            ]
            : [],
        ),
        ...Panel.toChips(
          icons.size,
          "TERIOCK.SYSTEMS.Species.FIELDS.size.enabled.label",
          this.size.enabled
            ? [
              _loc("TERIOCK.SYSTEMS.Species.PANELS.size.value", { value: this.size.value }),
              this.size.min && this.size.max
                ? {
                  icon: icons.minSize,
                  label: _loc("TERIOCK.SYSTEMS.Species.PANELS.size.min", { value: this.size.min }),
                }
                : "",
              this.size.min && this.size.max
                ? {
                  icon: icons.maxSize,
                  label: _loc("TERIOCK.SYSTEMS.Species.PANELS.size.max", { value: this.size.max }),
                }
                : "",
            ]
            : [],
        ),
        ...this._taxonomyChips,
        ...this._metaphysicsChips,
      ]);
      return { ...(await super.getPanelParts()), chips };
    }
  }

  return SpeciesPanelPart;
}
