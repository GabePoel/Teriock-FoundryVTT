import { AutomatableSystemMixin, CommonSystemMixin, HierarchySystemMixin } from "../_module.mjs";
import { TeriockChatMessage } from "../../../../documents/_module.mjs";
import { makeIcon, mergeMetadata, mixClasses, objectMap } from "../../../../utils/_module.mjs";
import { ExtendedSetField, FormulaField, MultiChangeField } from "../../../fields/_module.mjs";
import { ExecutableDataMixin } from "../../../mixins/_module.mjs";
import { CommonDocumentSettingsModel } from "../../../models/settings-models/_module.mjs";

const { fields } = foundry.data;
const { ImagePopout } = foundry.applications.apps;

const LEGACY_KINDS = {
  blessing: "neutral",
  echo: "bespoke",
  effect: "neutral",
  enchanted: "partial",
  equipment: "neutral",
  familiar: "neutral",
  flaw: "negative",
  gifted: "partial",
  innate: "wondrous",
  intrinsic: "mundane",
  learned: "positive",
  magic: "wondrous",
  mount: "neutral",
  normal: "positive",
  other: "neutral",
  pact: "neutral",
  special: "wondrous",
  unknown: "neutral",
};

/**
 * @import { TypeDataModel } from "@common/abstract/_module.mjs";
 */

/**
 * @template {MixinBase<typeof TypeDataModel>} T
 * @param {T} Base
 */
export default function ChildSystemMixin(Base) {
  /**
   * @mixes CommonSystem
   * @mixes AutomatableSystem
   * @mixes ExecutableData
   * @mixes HierarchySystem
   * @mixin
   * @implements {Teriock.Models.ChildSystemData}
   */
  class ChildSystem
    extends mixClasses(
      /** @type {InitializedDataModel<T, Teriock.Models.ChildSystemData>} */ (Base),
      CommonSystemMixin,
      ExecutableDataMixin,
      AutomatableSystemMixin,
      HierarchySystemMixin,
    )
  {
    /** @inheritDoc */
    static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.SYSTEMS.Child"];

    /**
     * @inheritDoc
     * @type {Teriock.Metadata.ChildSystemMetadata}
     */
    static metadata = mergeMetadata(super.metadata, {
      initialKind: "positive",
      preserveOnRefresh: ["system.competence", ...super.metadata.preserveOnRefresh],
      tags: { triggerable: true },
    });

    /** @inheritDoc */
    static get executionClass() {
      return teriock.executions.abstract.DocumentExecution;
    }

    /** @inheritDoc */
    static defineSchema() {
      return Object.assign(super.defineSchema(), {
        boosts: new MultiChangeField(
          objectMap(
            TERIOCK.CONFIG.command,
            e => new FormulaField({ deterministic: false, initial: "", label: e.label }),
            { filter: e => e.numeric },
          ),
          { persisted: false },
        ),
        forceSuppressed: new fields.BooleanField({ persisted: false }),
        ignoredSuppressions: new ExtendedSetField(new fields.StringField({ choices: TERIOCK.CONFIG.tip.suppression }), {
          columns: 2,
          inputType: "checkboxes",
        }),
        kind: new fields.StringField({
          blank: false,
          choices: TERIOCK.CONFIG.kind,
          initial: this.metadata.initialKind,
          required: true,
        }),
        settings: new fields.EmbeddedDataField(CommonDocumentSettingsModel),
      });
    }

    /** @inheritDoc */
    static migrateData(source, options) {
      if (source.kind in LEGACY_KINDS) { source.kind = LEGACY_KINDS[source.kind]; }
      return super.migrateData(source, options);
    }

    /**
     * Localized error messages for {@link ChildSystem.displayTips}.
     * @returns {Set<string>}
     */
    #getTipErrorMessages() {
      return new Set(
        Object.entries(this._getTipErrors()).filter(([k, v]) =>
          !game.settings.get("teriock", "hiddenErrorMessages").has(k) && v()
        ).map(([k, _v]) => k),
      ).map(k => TERIOCK.CONFIG.tip.error[k].message);
    }

    /**
     * Localized suppression messages for {@link ChildSystem.displayTips}.
     * @returns {Set<string>}
     */
    #getTipSuppressionMessages() {
      if (game.settings.get("teriock", "hiddenSuppressionMessageTypes").has(this.parent.type)) { return new Set(); }
      return new Set(
        Object.entries(this._getTipSuppressions()).filter(([k, v]) =>
          !game.settings.get("teriock", "hiddenSuppressionMessages").has(k) && !this.ignoredSuppressions.has(k) && v()
        ).map(([k, _v]) => k),
      ).map(k => TERIOCK.CONFIG.tip.suppression[k].message);
    }

    /** @inheritDoc */
    get _color() {
      return this._kindEntry.color;
    }

    /** @inheritDoc */
    get _displayInputs() {
      const suppressions = this._getTipSuppressions();
      return ["system.kind", ...super._displayInputs, {
        choices: Object.fromEntries(Object.entries(TERIOCK.CONFIG.tip.suppression).filter(([k]) => k in suppressions)),
        fieldset: "suppression",
        path: "system.ignoredSuppressions",
      }];
    }

    /** @inheritDoc */
    get _embedIcons() {
      return [...super._embedIcons, {
        action: "chatDoc",
        icon: TERIOCK.DISPLAY.icons.manifest.ui.chat,
        tooltip: _loc("TERIOCK.SYSTEMS.Child.MENU.shareWriteup"),
        visible: this.parent.testUserPermission(game.user, "OBSERVER"),
        onClick: async () => await this.parent.toMessage(),
      }, {
        action: "toggleDisabledDoc",
        icon: this.parent.disabled
          ? TERIOCK.DISPLAY.icons.manifest.ui.disabled
          : TERIOCK.DISPLAY.icons.manifest.ui.enabled,
        tooltip: this.parent.disabled
          ? _loc("TERIOCK.SYSTEMS.Child.EMBED.disabled")
          : _loc("TERIOCK.SYSTEMS.Child.EMBED.enabled"),
        visible: this.parent.isEditable && Boolean(this.metadata.disabledPath),
        onClick: () => this.parent.update({ [this.metadata.disabledPath]: !this.parent.disabled }),
      }];
    }

    /**
     * Panel chip that shows only this document's kind.
     * @returns {Teriock.Panels.PanelChip}
     */
    get _kindChip() {
      return {
        icon: this._kindEntry.icon,
        label: this.schema.fields.kind.label,
        wrappers: [_loc(this._kindEntry.label)],
      };
    }

    /**
     * Config entry for the current kind.
     * @returns {Teriock.Config.KindEntry}
     */
    get _kindEntry() {
      return TERIOCK.CONFIG.kind[this.kind];
    }

    /** @inheritDoc */
    get _masterText() {
      return this.parent.master?.documentName === "Actor" ? "" : super._masterText;
    }

    /**
     * Status tags.
     * @returns {Teriock.Display.DisplayTag[]}
     */
    get _statusTags() {
      return [{
        label: this.parent.active ? "TERIOCK.SHEETS.Common.TAGS.active" : "TERIOCK.SHEETS.Common.TAGS.inactive",
        tooltip: "TERIOCK.SHEETS.Child.DISPLAY.activeStatus",
      }];
    }

    /** @inheritDoc */
    get displayTips() {
      return [
        ...[...this.#getTipSuppressionMessages()].map(text => ({ level: "warning", text })),
        ...[...this.#getTipErrorMessages()].map(text => ({ level: "error", text })),
      ];
    }

    /** @inheritDoc */
    get embedParts() {
      const observer = this.parent.testUserPermission(game.user, "OBSERVER");
      return Object.assign(super.embedParts, {
        action: observer ? "executeDoc" : null,
        executable: observer,
        makeTooltip: true,
        struck: this.parent.disabled,
      });
    }

    /** @inheritDoc */
    get executionLabel() {
      return _loc("TERIOCK.SYSTEMS.Child.USAGE.use", { value: this.parent.name });
    }

    /** @returns {boolean} */
    get isExecutable() {
      return this.constructor.metadata.tags.executable;
    }

    /**
     * Whether this should be made suppressed.
     * @returns {boolean}
     */
    get isSuppressed() {
      return Object.entries(this._getTipSuppressions()).some(([k, s]) => !this.ignoredSuppressions.has(k) && s());
    }

    /**
     * Position of the current kind among all kinds.
     * @returns {number}
     */
    get kindIndex() {
      return Object.keys(TERIOCK.CONFIG.kind).indexOf(this.kind);
    }

    /** @inheritDoc */
    async _execute(data = {}, options = {}) {
      options.actor ??= this.actor;
      options.source = this.parent;
      await this.constructor.executionClass.create(data, options);
    }

    /**
     * Errors are just messages don't affect functionality. Each one has a notification message registered in the tip
     * config and a method to call to check if this has an error.
     * @returns {Record<Teriock.Config.ErrorMessageKey, () => boolean}
     */
    _getTipErrors() {
      return {};
    }

    /**
     * Suppressions determine if this is suppressed or not. Each one has a notification message registered in the tip
     * config and a method to call to check if this is suppressed.
     * @returns {Record<Teriock.Config.SuppressionMessageKey, () => boolean>}
     */
    _getTipSuppressions() {
      return {
        disabled: this._isSuppressedDisabled.bind(this),
        elderInactive: this._isSuppressedElder.bind(this),
        forced: this._isSuppressedForced.bind(this),
      };
    }

    /**
     * If this is suppressed due to being disabled.
     * @returns {boolean}
     */
    _isSuppressedDisabled() {
      return this.parent.disabled;
    }

    /**
     * If this is suppressed due to its parent being inactive.
     * @returns {boolean}
     */
    _isSuppressedElder() {
      return this.parent.elder?.active === false;
    }

    /**
     * If this is suppressed due to something explicitly forcing it to be that way.
     * @returns {boolean}
     */
    _isSuppressedForced() {
      return this.forceSuppressed;
    }

    /**
     * Ensure {@link ChildSystem._kindChip} is the first panel chip.
     * @param {Teriock.Panels.PanelChip[]} [chips]
     * @returns {Teriock.Panels.PanelChip[]}
     * @todo This is clunky and I should do better. The homies deserve better.
     */
    _withKindChip(chips = []) {
      return [this._kindChip, ...chips.filter(Boolean)];
    }

    /** @inheritDoc */
    getEmbedContextMenuEntries(doc) {
      const entries = super.getEmbedContextMenuEntries(doc);
      entries.push(...[
        {
          group: "usage",
          icon: makeIcon(this.executionIcon, "contextMenu"),
          label: this.executionLabel,
          visible: this.isExecutable && (this.actor && !this.actor.inCompendium
            ? this.actor.isOwner
            : this.parent.testUserPermission(game.user, "OBSERVER")),
          onClick: async () => await this.execute(),
        },
        {
          group: "control",
          icon: makeIcon(TERIOCK.DISPLAY.icons.manifest.ui.enable, "contextMenu"),
          label: _loc("TERIOCK.SYSTEMS.Child.MENU.enable"),
          visible: this.parent?.isEditable
            && this.parent.disabled
            && Boolean(this.metadata.disabledPath)
            && doc !== this.parent,
          onClick: async () => await this.parent.update({ [this.metadata.disabledPath]: false }),
        },
        {
          group: "control",
          icon: makeIcon(TERIOCK.DISPLAY.icons.manifest.ui.disable, "contextMenu"),
          label: _loc("TERIOCK.SYSTEMS.Child.MENU.disable"),
          visible: this.parent?.isEditable
            && !this.parent.disabled
            && Boolean(this.metadata.disabledPath)
            && !(this.parent.type === "ability" && this.isVirtual)
            && doc !== this.parent,
          onClick: async () => await this.parent.update({ [this.metadata.disabledPath]: true }),
        },
        {
          group: "open",
          icon: makeIcon(TERIOCK.DISPLAY.icons.manifest.ui.image, "contextMenu"),
          label: _loc("TERIOCK.SYSTEMS.Child.MENU.openImage"),
          onClick: async () => {
            await new ImagePopout({
              src: this.parent.img,
              uuid: this.parent.uuid,
              window: { title: this.parent.fullName },
            }).render(true);
          },
        },
        {
          group: "share",
          icon: makeIcon(TERIOCK.DISPLAY.icons.manifest.ui.shareImage, "contextMenu"),
          label: _loc("TERIOCK.SYSTEMS.Child.MENU.shareImage"),
          onClick: async () => TeriockChatMessage.fromImg(this.parent.img, { actor: this.actor }),
        },
        {
          group: "share",
          icon: makeIcon(TERIOCK.DISPLAY.icons.manifest.ui.shareText, "contextMenu"),
          label: _loc("TERIOCK.SYSTEMS.Child.MENU.shareWriteup"),
          onClick: this.parent.toMessage.bind(this.parent),
          visible: this.parent.testUserPermission(game.user, "OBSERVER"),
        },
        this._getPanelCardContextMenuEntry(),
        {
          action: "duplicateDoc",
          group: "document",
          icon: makeIcon(TERIOCK.DISPLAY.icons.manifest.ui.duplicate, "contextMenu"),
          label: _loc("SIDEBAR.Duplicate"),
          onClick: async () => await this.parent.duplicate(),
          visible: () => this.parent._checkValidEditorDocument(doc, { self: false }),
        },
      ]);
      return entries;
    }

    /** @inheritDoc */
    getLocalRollData() {
      return Object.assign(super.getLocalRollData(), { [`kind.${this.kind}`]: 1 });
    }

    /** @inheritDoc */
    async getPanelParts() {
      const parts = await super.getPanelParts();
      parts.chips = this._withKindChip(parts.chips);
      return parts;
    }
  }

  return ChildSystem;
}
