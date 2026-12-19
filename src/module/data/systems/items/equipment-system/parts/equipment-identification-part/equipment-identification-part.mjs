import { TeriockDialog } from "../../../../../../applications/api/_module.mjs";
import { DocumentSelector } from "../../../../../../applications/dialogs/_module.mjs";
import { TeriockTextEditor } from "../../../../../../applications/ux/_module.mjs";
import {
  buildWriteOperation,
  fromIdentifier,
  getName,
  makeIcon,
  makeIconClass,
} from "../../../../../../utils/_module.mjs";

const { fields } = foundry.data;

/**
 * Equipment data model mixin that handles identifying and reading magic.
 *
 * Relevant wiki pages:
 * - [Identify](https://wiki.teriock.com/index.php/Ability:Identify)
 * - [Read Magic](https://wiki.teriock.com/index.php/Ability:Read_Magic)
 *
 * @template {MixinBase} T
 * @param {T} Base
 */
export default function EquipmentIdentificationPart(Base) {
  /**
   * @mixin
   * @implements {Teriock.Models.EquipmentIdentificationPartData}
   * @property {TeriockItem<"equipment">} parent
   */
  class EquipmentIdentificationPart
    extends /** @type {InitializedDataModel<T, Teriock.Models.EquipmentIdentificationPartData>} */ (Base)
  {
    /** @inheritDoc */
    static defineSchema() {
      return {
        ...super.defineSchema(),
        identification: new fields.SchemaField({
          description: new fields.HTMLField(),
          identified: new fields.BooleanField({ initial: true }),
          name: new fields.StringField({ gm: true }),
          read: new fields.BooleanField({ initial: true }),
        }),
      };
    }

    /** @inheritDoc */
    get _displayFieldDescription() {
      const field = super._displayFieldDescription;
      return this.parent.isSecret ? { ...field, path: "system.identification.description" } : field;
    }

    /** @inheritDoc */
    get _displayFields() {
      const fields = super._displayFields;
      if (game.user.isGM) {
        fields.push({ path: "system.identification.description", sheetOnly: this.identification.identified });
      }
      return fields;
    }

    /** @inheritDoc */
    get _displayInputs() {
      return super._displayInputs.filter(f => game.user.isGM || this.identification.read || f !== "system.kind");
    }

    /** @inheritDoc */
    get _displayInputsAttunable() {
      return super._displayInputsAttunable.filter(f => !this.isTierSecret || f.path !== "system.tier.raw");
    }

    /** @inheritDoc */
    get _displayInputsMetaphysics() {
      return this.parent.isSecret ? [] : super._displayInputsMetaphysics;
    }

    /**
     * Identification tags.
     * @returns {Teriock.Display.DisplayTag[]}
     */
    get _identificationTags() {
      const tags = [];
      if (this.identification.identified) {
        tags.push({
          label: "TERIOCK.SYSTEMS.Equipment.FIELDS.identification.identified.label",
          tooltip: "TERIOCK.SYSTEMS.Equipment.FIELDS.identification.label",
        });
      } else {
        tags.push({
          label: "TERIOCK.SYSTEMS.Equipment.FIELDS.identification.identified.inverse",
          tooltip: "TERIOCK.SYSTEMS.Equipment.FIELDS.identification.label",
        });
        if (this.identification.read) {
          tags.push({
            label: "TERIOCK.SYSTEMS.Equipment.FIELDS.identification.read.label",
            tooltip: "TERIOCK.SYSTEMS.Equipment.FIELDS.identification.label",
          });
        }
      }
      return tags;
    }

    /** @inheritDoc */
    get _metaphysicsTags() {
      return this.parent.isSecret ? [] : super._metaphysicsTags;
    }

    /** @inheritDoc */
    get _refreshRecursively() {
      return this.identification.identified && super._refreshRecursively;
    }

    /** @inheritDoc */
    get hasSecrets() {
      return !this.identification.identified || super.hasSecrets;
    }

    /**
     * Whether this equipment's tier is secret. Attunement reveals the tier.
     * @returns {boolean}
     */
    get isTierSecret() {
      return this.parent.isSecret && !this.isAttuned;
    }

    /** @inheritDoc */
    appendToDescription(key, text, title) {
      super.appendToDescription(key, text, title);
      if (!this.identification.identified) {
        this.identification.description = TeriockTextEditor.addSection(
          this.identification.description,
          key,
          text,
          title,
        );
      }
    }

    /** @inheritDoc */
    async attune() {
      // Unidentified equipment needs GM approval before it can be attuned
      if (this.parent.isSecret && !this.attunement) {
        const format = { name: this.parent.fullName };
        if (game.users.activeGM) {
          ui.notifications.info("TERIOCK.SYSTEMS.Equipment.QUERY.Attune.ask", { format, localize: true });
        }
        const content = await TeriockTextEditor.enrichHTML(
          _loc("TERIOCK.SYSTEMS.Equipment.QUERY.Attune.question", {
            item: `@UUID[${this.parent.uuid}]{${this.identification.name}}`,
            user: game.user.link,
          }),
        );
        const doAttune = game.user.isGM
          || (game.users.activeGM
            && await TeriockDialog.query(game.users.activeGM, "confirm", {
              content,
              modal: false,
              window: {
                icon: makeIconClass(TERIOCK.DISPLAY.icons.manifest.attunable.attune, "title"),
                title: _loc("TERIOCK.SYSTEMS.Equipment.QUERY.Attune.title"),
              },
            }));
        if (!doAttune) {
          ui.notifications.error("TERIOCK.SYSTEMS.Equipment.QUERY.Attune.failure", { format, localize: true });
          return null;
        }
      }
      return super.attune();
    }

    /** @inheritDoc */
    getEmbedContextMenuEntries(doc) {
      return [...super.getEmbedContextMenuEntries(doc), {
        group: "usage",
        icon: makeIcon(TERIOCK.DISPLAY.icons.manifest.equipment.identify, "contextMenu"),
        label: _loc("TERIOCK.SYSTEMS.Equipment.MENU.identify"),
        onClick: this.identify.bind(this),
        visible: this.parent.isEditable && !this.identification.identified,
      }, {
        group: "usage",
        icon: makeIcon(TERIOCK.DISPLAY.icons.manifest.equipment.readMagic, "contextMenu"),
        label: _loc("TERIOCK.SYSTEMS.Equipment.MENU.readMagic"),
        onClick: this.readMagic.bind(this),
        visible: this.parent.isEditable && !this.identification.identified && !this.identification.read,
      }, {
        group: "usage",
        icon: makeIcon(TERIOCK.DISPLAY.icons.manifest.equipment.unidentify, "contextMenu"),
        label: _loc("TERIOCK.SYSTEMS.Equipment.MENU.unidentify"),
        onClick: this.unidentify.bind(this),
        visible: this.parent.isEditable && this.identification.identified && game.user.isGM,
      }];
    }

    /** @inheritDoc */
    getLocalRollData() {
      return Object.assign(super.getLocalRollData(), {
        identified: Number(this.identification.identified),
        read: Number(this.identification.read),
      });
    }

    /**
     * Identifies the equipment.
     *
     * Relevant wiki pages:
     * - [Identify](https://wiki.teriock.com/index.php/Ability:Identify)
     *
     * @returns {Promise<void>}
     */
    async identify() {
      if (!this.identification.identified && game.users.activeGM) {
        ui.notifications.info("TERIOCK.SYSTEMS.Equipment.QUERY.Identify.ask", {
          format: { name: this.parent.fullName },
          localize: true,
        });
        const doIdentify = await game.users.queryGM("teriock.identifyItem", {
          itemUuid: this.parent.uuid,
          userUuid: game.user.uuid,
        }, { failPrefix: "TERIOCK.SYSTEMS.Equipment.QUERY.Identify.failPrefix", localize: true });
        if (doIdentify) {
          ui.notifications.success("TERIOCK.SYSTEMS.Equipment.QUERY.Identify.success", {
            format: { name: this.parent.fullName },
            localize: true,
          });
          await this.parent.fireTrigger("identify");
          return;
        }
      }
      ui.notifications.error("TERIOCK.SYSTEMS.Equipment.QUERY.Identify.failure", {
        format: { name: this.parent.fullName },
        localize: true,
      });
    }

    /** @inheritDoc */
    prepareBaseData() {
      super.prepareBaseData();
      this.identification.description = this._source.identification.description;
    }

    /** @inheritDoc */
    prepareDerivedData() {
      super.prepareDerivedData();
      if (!this.identification.read) { this.kind = "neutral"; }
    }

    /**
     * Reads magic on the equipment.
     *
     * Relevant wiki pages:
     * - [Read Magic](https://wiki.teriock.com/index.php/Ability:Read_Magic)
     * - [Magic](https://wiki.teriock.com/index.php/Property:Magic)
     *
     * @returns {Promise<void>}
     */
    async readMagic() {
      if (!this.identification.identified && !this.identification.read) {
        if (game.users.activeGM) {
          ui.notifications.info("TERIOCK.SYSTEMS.Equipment.QUERY.ReadMagic.ask", {
            format: { name: this.parent.fullName },
            localize: true,
          });
        }
        const content = await TeriockTextEditor.enrichHTML(
          _loc("TERIOCK.SYSTEMS.Equipment.QUERY.ReadMagic.question", {
            item: `@UUID[${this.parent.uuid}]{${this.identification.name}}`,
            user: game.user.link,
          }),
        );
        const doReadMagic = game.user.isGM
          || (game.users.activeGM
            && await TeriockDialog.query(game.users.activeGM, "confirm", {
              content,
              modal: false,
              window: {
                icon: makeIconClass(TERIOCK.DISPLAY.icons.manifest.equipment.readMagic, "title"),
                title: _loc("TERIOCK.SYSTEMS.Equipment.QUERY.ReadMagic.title"),
              },
            }));
        if (doReadMagic) {
          await this.parent.update({ "system.identification.read": true }, { asGM: true });
          ui.notifications.success("TERIOCK.SYSTEMS.Equipment.QUERY.ReadMagic.success", {
            format: { name: this.parent.fullName },
            localize: true,
          });
          await this.parent.fireTrigger("readMagic");
        } else {
          ui.notifications.error("TERIOCK.SYSTEMS.Equipment.QUERY.ReadMagic.failure", {
            format: { name: this.parent.fullName },
            localize: true,
          });
        }
      }
    }

    /** @inheritDoc */
    toRefreshObject(document, options = {}) {
      const obj = super.toRefreshObject(document, options);
      if (!options.fullOverride && !this.identification.identified) { delete obj.name; }
      return obj;
    }

    /**
     * Removes identification from the equipment.
     *
     * Relevant wiki pages:
     * - [Identify](https://wiki.teriock.com/index.php/Ability:Identify)
     *
     * @returns {Promise<void>}
     */
    async unidentify() {
      if (this.identification.identified && game.user.isGM) {
        const uncheckedPropertySlugs = [...TERIOCK.CONFIG.equipment.unidentifiedProperties];
        const reference = await fromIdentifier(`equipment:${this.equipmentType}`);
        if (reference) {
          uncheckedPropertySlugs.push(...reference.previewedTypes.property.map(p => p.system.slug));
        }
        const revealed = this.parent.children.documentsByTag.revealable.filter(c => c.system.revealed);
        const checked = revealed.filter(e => e.type !== "property" || !uncheckedPropertySlugs.includes(e.system.slug))
          .map(e => e.uuid);
        const toReveal = await DocumentSelector.selectMulti(revealed, {
          checked,
          hint: _loc("TERIOCK.SYSTEMS.Equipment.QUERY.Unidentify.hint"),
          noDocumentsMessage: _loc("TERIOCK.SYSTEMS.Equipment.QUERY.Unidentify.noDocumentsMessage"),
          silent: true,
        });
        if (!toReveal) { return; }
        const revealOperation = this.parent.getUpdateChildDocumentsOperation(
          "ActiveEffect",
          toReveal.map(e => {
            return { _id: e._id, "system.revealed": false };
          }),
        );
        const itemOperation = await buildWriteOperation({
          action: "update",
          docData: {
            name: _loc("TERIOCK.SYSTEMS.Equipment.QUERY.Unidentify.name", {
              type: this.equipmentType ? getName(`equipment:${this.equipmentType}`) : _loc("TYPES.Item.equipment"),
            }),
            "system.identification.identified": false,
            "system.identification.name": this.parent._source.name,
            "system.identification.read": false,
          },
          uuid: this.parent.uuid,
        });
        await foundry.documents.modifyBatch([revealOperation, itemOperation].filter(Boolean));
      } else {
        ui.notifications.warn("TERIOCK.SYSTEMS.Equipment.QUERY.Unidentify.alreadyUnidentified", { localize: true });
      }
    }
  }

  return EquipmentIdentificationPart;
}
