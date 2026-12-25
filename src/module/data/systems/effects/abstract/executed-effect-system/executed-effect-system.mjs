import ApplicableEffectSystem from "../applicable-effect-system.mjs";

const { fields } = foundry.data;

/**
 * Effect data model for effects applied by an execution.
 * @extends {ApplicableEffectSystem}
 */
export default class ExecutedEffectSystem extends ApplicableEffectSystem {
  /** @inheritDoc */
  static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.EXECUTED"];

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
  get _metaphysicsChips() {
    const chips = super._metaphysicsChips;
    if (this.sustained) {
      chips.push({
        icon: TERIOCK.DISPLAY.icons.manifest.ability.effectType,
        label: "TERIOCK.EXECUTED.FIELDS.sustained.label",
        tooltip: "TERIOCK.METAPHYSICS.FIELDS.effectTypes.label",
      });
    }
    return chips;
  }

  /** @inheritDoc */
  get _nameTags() {
    const tags = super._nameTags;
    if (this.critical) { tags.unshift(_loc("TERIOCK.EXECUTED.FIELDS.critical.label")); }
    return tags;
  }

  /** @inheritDoc */
  get _panelChips() {
    const icon = TERIOCK.DISPLAY.icons.manifest.ability.execution;
    const tooltip = "TERIOCK.EXECUTION.Execution";
    return [
      ...super._panelChips,
      this.critical && { icon, label: "TERIOCK.EXECUTED.FIELDS.critical.label", tooltip },
      this.heightened
      && {
        icon,
        label: _loc(`TERIOCK.EXECUTED.HEIGHTENED.${game.i18n.pluralRules.select(this.heightened)}`, {
          value: this.heightened,
        }),
        tooltip,
      },
    ].filter(Boolean);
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
