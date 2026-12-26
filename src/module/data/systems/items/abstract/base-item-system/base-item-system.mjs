import { TeriockTextEditor } from "../../../../../applications/ux/_module.mjs";
import { mergeMetadata, mixClasses } from "../../../../../utils/_module.mjs";
import { nullIdField } from "../../../../fields/tools/builders.mjs";
import { Panel } from "../../../../pseudo-documents/_module.mjs";
import {
  AdvanceableSystemMixin,
  BaseSystemMixin,
  ChildSystemMixin,
  GmNotesSystemMixin,
  ReferenceSystemMixin,
} from "../../../mixins/_module.mjs";

const { fields } = foundry.data;
const { TypeDataModel } = foundry.abstract;

/**
 * Base item data model.
 * @extends {TypeDataModel}
 * @mixes AdvanceableSystem
 * @mixes GmNotesSystem
 * @mixes ChildSystem
 * @mixes ReferenceSystem
 */
export default class BaseItemSystem
  extends mixClasses(
    TypeDataModel,
    BaseSystemMixin,
    ChildSystemMixin,
    AdvanceableSystemMixin,
    GmNotesSystemMixin,
    ReferenceSystemMixin,
  )
{
  /** @inheritDoc */
  static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.ITEM"];

  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, {
    childTypes: ["ability", "fluency", "resource"],
    descriptionPath: "system.description",
    disabledPath: "system.disabled",
    documentName: "Item",
    preserveOnRefresh: ["system.disabled", ...super.metadata.preserveOnRefresh],
  });

  /** @inheritDoc */
  static defineSchema() {
    return Object.assign(super.defineSchema(), {
      _dep: nullIdField(),
      description: new fields.HTMLField({ secret: true, textSearch: true }),
      disabled: new fields.BooleanField(),
      rotators: new fields.BooleanField({ info: "ability:rotators", initial: true }),
    });
  }

  /** @inheritDoc */
  static migrateData(source, options) {
    const sections = Object.entries(TERIOCK.CONFIG.section).filter(([, { types }]) =>
      types[this.metadata.type] ?? types.Item
    );
    if (!options?.partial && sections.some(([, { path }]) => path && path.slice(7) in source)) {
      const body = source.description ?? "";
      source.description = sections.reduce((description, [key, { path }]) => {
        const field = path.slice(7);
        const text = source[field];
        delete source[field];
        if (!text || body.includes(`data-section="${key}"`)) { return description; }
        return TeriockTextEditor.addSection(description, key, text);
      }, body);
    }
    return super.migrateData(source, options);
  }

  /** @inheritDoc */
  get _displayInputs() {
    return [...super._displayInputs, { fieldset: "suppression", path: "system.rotators" }, {
      fieldset: "status",
      path: "system.disabled",
    }];
  }

  /**
   * Visible affinities this item has itself instead of granting to its actor.
   * @returns {Affinity[]}
   */
  get receivedAffinities() {
    const effects = Array.from(this.parent.allApplicableEffects()).filter(e =>
      e.active && e.metadata.tags.granted && (e.system.revealed !== false || game.user.isGM)
    );
    const sources = this.parent.isSecret ? effects : [this.parent, ...effects];
    return sources.flatMap(d => d.system.affinities?.active ?? []).filter(a =>
      a.subject === this.parent && a.isPassive && !a.children
    );
  }

  /** @inheritDoc */
  _getTipSuppressions() {
    return { ...super._getTipSuppressions(), dependee: this._isSuppressedDependee.bind(this) };
  }

  /**
   * If this is suppressed due to its dependee being inactive.
   * @returns {boolean}
   * @category Dependents
   */
  _isSuppressedDependee() {
    return this.parent.dependee?.active === false;
  }

  /** @inheritDoc */
  async getPanelParts() {
    const parts = await super.getPanelParts();
    const affinities = this.receivedAffinities.filter(a => {
      const { hasSecrets, revealed } = a.getNearestDocument().system;
      return !hasSecrets && revealed !== false;
    });
    if (affinities.length) {
      parts.associations.push(
        Panel.toAssociation(
          affinities,
          "EFFECT.TABS.affinities",
          TERIOCK.DISPLAY.icons.manifest.pseudoDocument.affinity,
        ),
      );
    }
    return parts;
  }
}
