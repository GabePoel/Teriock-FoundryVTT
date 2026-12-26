import { IdentifierSystemMixin, RefreshSystemMixin } from "../_module.mjs";
import { selectDocument } from "../../../../applications/dialogs/_module.mjs";
import {
  getSystemClass,
  makeIcon,
  mergeMetadata,
  mixClasses,
  pathSorterFactory,
  prefixObject,
} from "../../../../utils/_module.mjs";
import { PropagationDataMixin } from "../../../mixins/_module.mjs";
import { Panel } from "../../../pseudo-documents/_module.mjs";

const { fields } = foundry.data;

/**
 * @import { ContextMenuEntry } from "@client/applications/ux/context-menu.mjs";
 * @import { TypeDataModel } from "@common/abstract/_module.mjs";
 * @import { DatabaseCreateOperation } from "@common/abstract/_types.mjs";
 */

/**
 * @template {MixinBase<typeof TypeDataModel>} T
 * @param {T} Base
 */
export default function CommonSystemMixin(Base) {
  /**
   * @mixes IdentifierSystem
   * @mixes PropagationData
   * @mixes RefreshSystem
   * @mixin
   * @implements {Teriock.Models.CommonSystemData}
   */
  class CommonSystem
    extends mixClasses(
      /** @type {InitializedDataModel<T, Teriock.Models.CommonSystemData>} */ (Base),
      PropagationDataMixin,
      IdentifierSystemMixin,
      RefreshSystemMixin,
    )
  {
    /** @inheritDoc */
    static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.DOCUMENT"];

    /**
     * @inheritDoc
     * @type {Teriock.Metadata.CommonSystemMetadata}
     */
    static metadata = mergeMetadata(super.metadata, {
      childTypes: [],
      importable: false,
      labelPlural: "",
      preserveOnRefresh: ["system.slug", ...super.metadata.preserveOnRefresh],
    });

    /** @inheritDoc */
    static _onChangeCreateDialog(dialog) {
      super._onChangeCreateDialog(dialog);
      dialog.element.querySelector("[data-action=import]")?.classList.toggle("hidden", !this.metadata.importable);
    }

    /** @inheritDoc */
    static defineSchema() {
      return Object.assign(super.defineSchema(), { fixedPaths: new fields.SetField(new fields.StringField()) });
    }

    /**
     * Select an existing document of this type and get the data to create a copy of it.
     * @param {DatabaseCreateOperation & Teriock.Database._DatabaseWriteOperation} [createOptions]
     * @param {Teriock.Select.DocumentSelectionConfig} [config] - Config for the document selector.
     * @returns {Promise<object|null>}
     */
    static async importDocument(createOptions = {}, config = {}) {
      const selected = await selectDocument(this.metadata.type, config);
      if (!selected) { return null; }
      const data = game.collections.get(selected.documentName)?.fromCompendium(selected)
        ?? foundry.utils.mergeObject(selected.toObject(), { _stats: { compendiumSource: selected.uuid } });
      const { parent } = createOptions;
      if (parent && (await selected.system.runAdvancementsOnData?.(data, { parent })) === false) { return null; }
      return data;
    }

    /**
     * Check if an embed icon is visible.
     * @param {Teriock.Embeds.EmbedIcon} icon
     */
    #checkEmbedIcon(icon) {
      if (typeof icon.visible === "function") { return icon.visible(); }
      if (typeof icon.visible === "boolean") { return icon.visible; }
      return true;
    }

    /** @inheritDoc */
    get _defaultEmbedType() {
      return "panel";
    }

    /** @returns {Record<string, Teriock.Embeds.EmbedAction>} */
    get _embedActions() {
      return {};
    }

    /** @returns {Teriock.Embeds.EmbedIcon[]} */
    get _embedIcons() {
      return [];
    }

    /** @inheritDoc */
    get _inputContextKey() {
      return "document";
    }

    /** @returns {string} */
    get _masterText() {
      return this.parent.master?.fullName || this.parent.master?.name || "";
    }

    /**
     * The types of children this document can have.
     * @returns {Teriock.Documents.CommonType[]}
     */
    get childTypes() {
      return this.metadata.childTypes;
    }

    /**
     * Chips that describe this wherever it is displayed.
     * @returns {Teriock.Display.DisplayChip[]}
     */
    get chips() {
      return [];
    }

    /** @returns {Partial<Teriock.Embeds.EmbedParts>} */
    get embedParts() {
      return {
        chips: this.chips.filter(c => !c.optional),
        color: this.color,
        draggable: this.getNearestDocument().isViewer,
        icons: this._embedIcons.filter(i => this.#checkEmbedIcon(i)),
        id: /** @type {ID<TeriockActiveEffect|TeriockActor|TeriockItem>} */ this.parent.id,
        img: this.parent.img,
        inactive: !this.parent.active,
        makeTooltip: false,
        openable: true,
        parentId: /** @type {ID<TeriockActiveEffect|TeriockActor|TeriockItem>} */ this.parent.parent?.id,
        source: this._masterText,
        struck: this.parent.disabled,
        title: this.parent.fullName,
        uuid: this.parent.uuid,
      };
    }

    /**
     * A single icon which denotes something about this document.
     * @returns {Teriock.Embeds.EmbedIcon|null}
     */
    get tagIcon() {
      return null;
    }

    /**
     * @inheritDoc
     * @returns {Teriock.Widgets.WidgetToggleEntry[]}
     */
    get widgetToggles() {
      if (!this.competence) { return super.widgetToggles; }
      const competenceToggles = Object.values(TERIOCK.CONFIG.competence.levels).map(({ icon, label, toggle }, i) => {
        const condition = i ? label : _loc("TERIOCK.COMPETENCE.NotProficient");
        return {
          group: "competence",
          icon,
          id: toggle,
          off: _loc("TERIOCK.WIDGET.DoesNotApplyIf", { condition }),
          on: _loc("TERIOCK.WIDGET.AppliesIf", { condition }),
        };
      });
      return [...competenceToggles, ...super.widgetToggles];
    }

    /**
     * A context menu entry which lets you open this as a panel.
     * @returns {ContextMenuEntry}
     */
    _getPanelCardContextMenuEntry() {
      return {
        action: "openPanelDoc",
        group: "share",
        icon: makeIcon(TERIOCK.DISPLAY.icons.manifest.ui.panel),
        label: _loc("TERIOCK.PANEL.Open"),
        onClick: async () => await this.getNearestDocument().openPanelSheet(),
        visible: () => game.settings.get("teriock", "openPanelContextMenuEntry") && this.getNearestDocument().isViewer,
      };
    }

    /**
     * Open a panel instead of a full editable sheet.
     * @param {Teriock.Embeds.EmbedOptions} _options
     * @returns {ContextMenuEntry[]}
     */
    getEmbedContextMenuEntries(_options) {
      return [];
    }

    /** @inheritDoc */
    getLocalRollData() {
      const [type, slug] = this.parent.identifier.split(":");
      const rollData = {
        [`identifier.${type}.${slug}`]: 1,
        [`slug.${slug}`]: 1,
        [`type.${type}`]: 1,
        name: this.parent.name,
      };
      if (this.metadata.tags.armament) { rollData.armament = 1; }
      if (!foundry.utils.isEmpty(this.parent.flags.rollData)) {
        Object.assign(rollData, foundry.utils.flattenObject({ flags: this.parent.flags.rollData }));
      }
      if (this.parent.parent?.identifier) {
        const [parentType, parentSlug] = this.parent.parent.identifier.split(":");
        Object.assign(rollData, {
          [`parent.identifier.${parentType}.${parentSlug}`]: 1,
          [`parent.slug.${parentSlug}`]: 1,
          [`parent.type.${parentType}`]: 1,
          ["parent.name"]: this.parent.parent.name,
        });
      }
      return Object.assign(super.getLocalRollData(), rollData);
    }

    /** @returns {Promise<Partial<Teriock.Panels.PanelParts>>} */
    async getPanelParts() {
      const parts = Object.assign(await super.getPanelParts(), {
        color: this.color,
        icon: this.metadata.icon,
        label: this.parent.typeLabel,
      });
      parts.associations ??= [];
      const children = this.parent.documentName === "Actor"
        ? (await this.parent.children.getContents())
        : await this.parent.previewed.getContents();
      const typeMap = Object.groupBy(children, c => c.type);
      for (const type of this.metadata.associationTypes ?? this.childTypes) {
        if (typeMap[type]) {
          const model = getSystemClass(type);
          let docs = typeMap[type];
          if (model.metadata.documentName === "ActiveEffect") {
            docs = docs.filter(e => !foundry.utils.hasProperty(e, "system.revealed") || e.system.revealed);
          }
          docs = docs.sort(pathSorterFactory(...model.metadata.sortPaths));
          parts.associations.push(Panel.toAssociation(docs, _loc(model.metadata.labelPlural), model.metadata.icon));
        }
      }
      return parts;
    }

    /** @inheritDoc */
    getRollData() {
      const actor = this.parent.actor;
      const rollData = actor && actor !== this.parent ? actor.getRollData() : {};
      return Object.assign(rollData, this.getSystemRollData());
    }

    /**
     * The `getLocalRollData` of this document under `this.doc` and of its nearest effect and item under
     * `this.effect` and `this.item`.
     * This gets merged into `getRollData` so that a document's formulas can reference itself and its host.
     * @returns {object}
     */
    getSystemRollData() {
      const local = this.getLocalRollData();
      const effect = this.parent.getNearestDocument("ActiveEffect");
      const item = this.parent.getNearestDocument("Item");
      return {
        ...(item ? prefixObject(item === this.parent ? local : item.system.getLocalRollData(), "this.item") : {}),
        ...(effect
          ? prefixObject(effect === this.parent ? local : effect.system.getLocalRollData(), "this.effect")
          : {}),
        ...prefixObject(local, "this.doc"),
      };
    }
  }

  return CommonSystem;
}
