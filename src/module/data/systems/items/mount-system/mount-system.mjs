import { dotJoin, fromIdentifier, getName, makeIcon, mergeMetadata, mixClasses } from "../../../../utils/_module.mjs";
import { mountTypeField } from "../../../fields/tools/builders.mjs";
import {
  AttunableSystemMixin,
  MetaphysicsSystemMixin,
  PriceSystemMixin,
  StattedSystemMixin,
  TaxonomySystemMixin,
} from "../../mixins/_module.mjs";
import { BaseItemSystem } from "../abstract/_module.mjs";

const { fields } = foundry.data;

/**
 * Mount-specific item data model.
 * @extends {BaseItemSystem}
 * @mixes AttunableSystem
 * @mixes MetaphysicsSystem
 * @mixes PriceSystem
 * @mixes StattedSystem
 * @mixes TaxonomySystem
 */
export default class MountSystem
  extends mixClasses(
    BaseItemSystem,
    AttunableSystemMixin,
    MetaphysicsSystemMixin,
    PriceSystemMixin,
    StattedSystemMixin,
    TaxonomySystemMixin,
  )
{
  /** @inheritDoc */
  static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.SYSTEMS.Mount"];

  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, {
    disabledPath: null,
    icon: TERIOCK.DISPLAY.icons.manifest.document.mount,
    img: TERIOCK.DISPLAY.thumbnails.manifest.document.mount,
    type: "mount",
  });

  /** @inheritDoc */
  static defineSchema() {
    return Object.assign(super.defineSchema(), {
      mounted: new fields.BooleanField({ initial: false, required: false }),
      mountType: mountTypeField(),
    });
  }

  /** @inheritDoc */
  get _displayInputs() {
    return ["system.mountType", ...super._displayInputs];
  }

  /** @inheritDoc */
  get _embedIcons() {
    return [...super._embedIcons, {
      action: "toggleMountedDoc",
      icon: this.mounted ? TERIOCK.DISPLAY.icons.manifest.ui.enabled : TERIOCK.DISPLAY.icons.manifest.ui.disabled,
      tooltip: this.mounted
        ? _loc("TERIOCK.SYSTEMS.Mount.EMBED.mounted")
        : _loc("TERIOCK.SYSTEMS.Mount.EMBED.unmounted"),
      visible: this.parent.isEditable,
      onClick: async () => {
        if (this.mounted) { await this.unmount(); }
        else { await this.mount(); }
      },
    }];
  }

  /** @inheritDoc */
  get _panelBars() {
    return [
      this._statBar,
      {
        icon: TERIOCK.DISPLAY.icons.manifest.document.mount,
        label: _loc("TERIOCK.SYSTEMS.Mount.FIELDS.mountType.label"),
        wrappers: [this.mountType && getName(`mount:${this.mountType}`)],
      },
      {
        icon: TERIOCK.DISPLAY.icons.manifest.stat.gp,
        label: _loc("TERIOCK.SYSTEMS.Attunable.PANELS.value"),
        wrappers: [...this._attunableWrappers, ...this._priceWrappers],
      },
      ...this._taxonomyBars,
      ...this._metaphysicsBars,
    ];
  }

  /** @inheritDoc */
  get _refreshPromises() {
    const promises = super._refreshPromises;
    if (this.mountType) {
      promises.push(
        this._formatRefreshPromise(
          fromIdentifier(`mount:${this.mountType}`),
          "TERIOCK.SYSTEMS.Mount.FIELDS.mountType.label",
        ),
      );
    }
    return promises;
  }

  /** @inheritDoc */
  get embedParts() {
    const parts = super.embedParts;
    return Object.assign(parts, {
      subtitle: this.mountType && getName(`mount:${this.mountType}`),
      text: dotJoin([...this._attunableWrappers, ...this._priceWrappers, parts.text]),
    });
  }

  /** @inheritDoc */
  _getTipSuppressions() {
    return Object.assign(super._getTipSuppressions(), { unmounted: this._isSuppressedUnmounted.bind(this) });
  }

  /**
   * If this is suppressed due to not being mounted.
   * @returns {boolean}
   */
  _isSuppressedUnmounted() {
    return !this.mounted;
  }

  /** @inheritDoc */
  getEmbedContextMenuEntries(doc) {
    return [...super.getEmbedContextMenuEntries(doc), {
      group: "control",
      icon: makeIcon(TERIOCK.DISPLAY.icons.manifest.ui.enable, "contextMenu"),
      label: _loc("TERIOCK.SYSTEMS.Mount.MENU.mount"),
      onClick: this.mount.bind(this),
      visible: !this.mounted && this.actor && this.parent._checkValidEditorDocument(doc, { self: false }),
    }, {
      group: "control",
      icon: makeIcon(TERIOCK.DISPLAY.icons.manifest.ui.disable, "contextMenu"),
      label: _loc("TERIOCK.SYSTEMS.Mount.MENU.unmount"),
      onClick: this.unmount.bind(this),
      visible: this.mounted && this.actor && this.parent._checkValidEditorDocument(doc, { self: false }),
    }];
  }

  /** @inheritDoc */
  getLocalRollData() {
    return Object.assign(super.getLocalRollData(), {
      ...(this.mountType && { [`mount.${this.mountType}`]: 1, "mount.type": getName(`mount:${this.mountType}`) }),
      mounted: Number(this.mounted),
    });
  }

  /**
   * Mount this mount.
   * @returns {Promise<void>}
   */
  async mount() {
    await this.parent.update({ "system.mounted": true });
    await this.parent.fireTrigger("mount");
  }

  /** @inheritDoc */
  prepareBaseData() {
    super.prepareBaseData();
    if (!this.actor) { this.mounted = true; }
  }

  /**
   * Unmount this mount.
   * @returns {Promise<void>}
   */
  async unmount() {
    await this.parent.fireTrigger("unmount");
    await this.parent.update({ "system.mounted": false });
  }
}
