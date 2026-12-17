import { Panel } from "../../../../pseudo-documents/_module.mjs";
import ApplicableEffectSystem from "../applicable-effect-system.mjs";

const { fields } = foundry.data;

/**
 * Effect data model for effects applied by an execution.
 * @extends {ApplicableEffectSystem}
 */
export default class ExecutedEffectSystem extends ApplicableEffectSystem {
  /** @inheritDoc */
  static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.SYSTEMS.Executed"];

  /** @inheritDoc */
  static defineSchema() {
    return Object.assign(super.defineSchema(), {
      critical: new fields.BooleanField({ info: "core:standard-and-critical-damage" }),
      executor: new fields.DocumentUUIDField({ nullable: true, type: "Actor" }),
      heightened: new fields.NumberField({ info: "core:heightening" }),
      sustained: new fields.BooleanField({ info: "core:sustained" }),
    });
  }

  /** @inheritDoc */
  get _displayInputs() {
    return [
      ...super._displayInputs,
      ...["critical", "heightened", "sustained"].map(k => ({
        fieldset: "execution",
        group: "effect",
        path: `system.${k}`,
      })),
    ];
  }

  /** @inheritDoc */
  get _metaphysicsTags() {
    const tags = super._metaphysicsTags;
    if (this.sustained) { tags.push(this.getStringForProperty("sustained")); }
    return tags;
  }

  /** @inheritDoc */
  get _nameTags() {
    const tags = super._nameTags;
    if (this.critical) { tags.unshift(_loc("TERIOCK.SYSTEMS.Applicable.PANELS.critical")); }
    return tags;
  }

  /** @inheritDoc */
  get _panelChips() {
    return [
      ...super._panelChips,
      ...Panel.toChips(TERIOCK.DISPLAY.icons.manifest.ability.execution, "TERIOCK.SYSTEMS.Executed.PANELS.execution", [
        this.critical ? _loc("TERIOCK.SYSTEMS.Applicable.PANELS.critical") : "",
        this.heightened
          ? this.heightened === 1
            ? _loc("TERIOCK.SYSTEMS.Applicable.PANELS.heightenedSingle")
            : _loc("TERIOCK.SYSTEMS.Applicable.PANELS.heightenedPlural", { value: this.heightened })
          : "",
      ]),
    ];
  }

  /**
   * The document that this is sustained by.
   * @returns {TeriockDocument|null}
   */
  get sustainedBy() {
    if (this.sustained && this.parent.origin) { return this.parent.fetchFromUuidSync(this.parent.origin); }
    return null;
  }

  /** @inheritDoc */
  _getTipSuppressions() {
    return { ...super._getTipSuppressions(), unsustained: this._isSuppressedUnsustained.bind(this) };
  }

  /**
   * If this is suppressed due to its sustainedBy being inactive.
   * @returns {boolean}
   */
  _isSuppressedUnsustained() {
    if (!game.settings.get("teriock", "trackSustainedConsequences")) { return false; }
    const sustainedBy = this.sustainedBy;
    if (!sustainedBy || sustainedBy === this.parent) { return false; }
    return (sustainedBy.top === this.parent.top && !sustainedBy.active);
  }
}
