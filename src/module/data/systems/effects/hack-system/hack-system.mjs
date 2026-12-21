import { ApplicableEffectSystem } from "../_module.mjs";
import { dotJoin, mergeMetadata, objectMap } from "../../../../utils/_module.mjs";
import { Panel } from "../../../pseudo-documents/_module.mjs";

const { fields } = foundry.data;

export default class HackSystem extends ApplicableEffectSystem {
  /** @inheritDoc */
  static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.HACK"];

  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, {
    icon: TERIOCK.DISPLAY.icons.manifest.ui.hack,
    img: TERIOCK.DISPLAY.thumbnails.manifest.document.hack,
    initialKind: "negative",
    labelPlural: "TYPES.ActiveEffect.hacks",
    tags: { developer: true },
    type: "hack",
  });

  /** @inheritDoc */
  static defineSchema() {
    return Object.assign(super.defineSchema(), {
      escalation: new fields.NumberField({ initial: 1, integer: true, min: 0, required: true }),
      part: new fields.StringField({
        blank: true,
        choices: objectMap(TERIOCK.CONFIG.hack, c => c.part, { localize: true, none: true }),
        initial: null,
        nullable: true,
      }),
      permanent: new fields.BooleanField(),
    });
  }

  /** @inheritDoc */
  get _displayInputs() {
    return [
      ...super._displayInputs,
      ...["permanent", "part", "escalation"].map(k => ({ fieldset: "hack", group: "effect", path: `system.${k}` })),
    ];
  }

  /** @inheritDoc */
  get _panelChips() {
    return [
      ...super._panelChips,
      this.part
      && {
        icon: TERIOCK.CONFIG.hack[this.part]?.icon,
        label: _loc("TYPES.ActiveEffect.hack"),
        wrappers: [TERIOCK.CONFIG.hack[this.part]?.part],
      },
      ...Panel.toChips(TERIOCK.DISPLAY.icons.manifest.effect.morganti, "TERIOCK.HACK.FIELDS.permanent.label", [
        this.permanent && _loc("TERIOCK.HACK.FIELDS.permanent.label"),
      ]),
    ].filter(Boolean);
  }

  /** @inheritDoc */
  get embedParts() {
    const textParts = [];
    if (this.part) { textParts.push(TERIOCK.CONFIG.hack[this.part]?.part); }
    if (this.permanent) { textParts.push(_loc("TERIOCK.HACK.FIELDS.permanent.label")); }
    return Object.assign(super.embedParts, { text: dotJoin(textParts) });
  }

  /** @inheritDoc */
  async _preCreate(data, options, user) {
    const yes = await super._preCreate(data, options, user);
    if (yes === false) { return false; }

    this.parent.updateSource(
      foundry.utils.mergeObject({ statuses: ["hacked"], system: { effectTypes: ["damaging"] } }, data),
    );
  }

  /** @inheritDoc */
  getLocalRollData() {
    return Object.assign(super.getLocalRollData(), {
      ...(this.part && { "hack.part": TERIOCK.CONFIG.hack[this.part]?.part }),
    });
  }

  /** @inheritDoc */
  prepareDerivedData() {
    super.prepareDerivedData();
    if (this.escalation && this.part) {
      this.changes.push({
        key: `system.hacks.${this.part}.value`,
        phase: "initial",
        priority: 5,
        type: "upgrade",
        value: String(this.escalation),
      });
      if (this.permanent) {
        this.changes.push({
          key: `system.hacks.${this.part}.min`,
          phase: "initial",
          priority: 5,
          type: "upgrade",
          value: String(this.escalation),
        });
      }
    }
  }
}
