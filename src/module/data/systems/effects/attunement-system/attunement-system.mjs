import { dotJoin, makeIcon, mergeMetadata } from "../../../../utils/_module.mjs";
import { LocalDocumentField } from "../../../fields/_module.mjs";
import { CleanedEffectSystem } from "../abstract/_module.mjs";

const { fields } = foundry.data;

/**
 * Attunement-specific effect data model.
 *
 * Relevant wiki pages:
 * - [Presence](https://wiki.teriock.com/index.php/Core:Presence)
 */
export default class AttunementSystem extends CleanedEffectSystem {
  /** @inheritDoc */
  static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.SYSTEMS.Attunement"];

  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, {
    icon: TERIOCK.DISPLAY.icons.manifest.document.attunement,
    img: TERIOCK.DISPLAY.thumbnails.manifest.document.attunement,
    initialKind: "other",
    kinds: _replace(TERIOCK.CONFIG.attunement.kind),
    tags: { executable: true },
    type: "attunement",
  });

  /** @inheritDoc */
  static get executionClass() {
    return teriock.executions.child.AttunementExecution;
  }

  /** @inheritDoc */
  static defineSchema() {
    return Object.assign(super.defineSchema(), {
      inheritTier: new fields.BooleanField({ info: "core:presence", initial: true }),
      target: new LocalDocumentField(foundry.documents.BaseItem, {
        filter: (d, m) => {
          if (!d.metadata?.tags.attunable) { return false; }
          const first = d.actor?.previewedTypes.attunement.find(a => a.system._source.target === d.id);
          return !first || first === m.getNearestDocument();
        },
      }),
      tier: new fields.NumberField({ info: "core:presence", initial: 0 }),
    });
  }

  /** @inheritDoc */
  get _displayInputs() {
    const inputs = [...super._displayInputs, "system.target", "system.inheritTier"];
    if (!this._source.inheritTier) { inputs.push("system.tier"); }
    return inputs;
  }

  /** @inheritDoc */
  get _embedIcons() {
    return [{
      action: "deattuneDoc",
      icon: TERIOCK.DISPLAY.icons.manifest.attunable.deattune,
      tooltip: _loc("TERIOCK.SYSTEMS.Attunable.MENU.deattune"),
      visible: this.parent.isEditable,
      onClick: async () => await this.deattune(),
    }, ...super._embedIcons];
  }

  /** @inheritDoc */
  get embedParts() {
    const parts = super.embedParts;
    parts.subtitle = _loc("TERIOCK.SYSTEMS.Attunement.PANELS.subtitle", { tier: this.tier || 0 });
    parts.text = dotJoin([_loc(this._kindEntry.label), this.usage]);
    return parts;
  }

  /**
   * Gets the usage status of the attunement target.
   * @returns {string} The usage status.
   */
  get usage() {
    if (this.target) {
      if (this.target.type === "equipment") {
        if (this.target.system.equipped) { return _loc("TERIOCK.SYSTEMS.Equipment.EMBED.equipped"); }
        return _loc("TERIOCK.SYSTEMS.Equipment.EMBED.unequipped");
      } else if (this.target.type === "mount") {
        if (this.target.system.mounted) { return _loc("TERIOCK.SYSTEMS.Mount.EMBED.mounted"); }
        return _loc("TERIOCK.SYSTEMS.Mount.EMBED.unmounted");
      }
      return _loc("TERIOCK.SYSTEMS.Attunement.USAGE.attuned");
    } else if (this._source.target) { return _loc("TERIOCK.SYSTEMS.Attunement.USAGE.missing"); }
    return "";
  }

  /**
   * Removes attunement.
   * @returns {Promise<void>}
   */
  async deattune() {
    await this.parent.delete();
  }

  /** @inheritDoc */
  getEmbedContextMenuEntries(doc) {
    const entries = super.getEmbedContextMenuEntries(doc).filter(e => e.action !== "duplicateDoc");
    return [...entries, {
      group: "attunement",
      icon: makeIcon(TERIOCK.DISPLAY.icons.manifest.attunable.deattune, "contextMenu"),
      label: _loc("TERIOCK.SYSTEMS.Attunable.MENU.deattune"),
      onClick: async () => await this.deattune(),
    }];
  }

  /** @inheritDoc */
  getLocalRollData() {
    return Object.assign(super.getLocalRollData(), { target: Number(Boolean(this.target)), tier: this.tier });
  }

  /** @inheritDoc */
  async getPanelParts() {
    const parts = await super.getPanelParts();
    parts.bars = this._withKindBar([{
      icon: TERIOCK.DISPLAY.icons.manifest.attunable.tier,
      info: "core:presence",
      label: _loc("TERIOCK.SYSTEMS.Attunable.FIELDS.tier.raw.label"),
      wrappers: [_loc("TERIOCK.SYSTEMS.Attunable.PANELS.tier", { value: this.tier || 0 })],
    }]);
    if (this.target) {
      parts.associations = [{
        cards: [{
          color: this.target.system.color,
          img: this.target.img,
          makeTooltip: true,
          name: this.target.fullName,
          type: this.target.type,
          uuid: this.target.uuid,
        }],
        icon: this.metadata.icon,
        title: _loc("TERIOCK.SYSTEMS.Attunement.PANELS.for"),
      }];
    }
    return parts;
  }

  /** @inheritDoc */
  prepareSpecialData() {
    super.prepareSpecialData();
    if (this.inheritTier && this.target) { this.tier = this.target.system.tier.value; }
  }
}
