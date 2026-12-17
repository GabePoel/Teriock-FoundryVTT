import { TeriockItem } from "../../../../../../documents/_module.mjs";
import { fromIdentifier, getName, makeIcon } from "../../../../../../utils/_module.mjs";

const { fields } = foundry.data;

/**
 * Ability equipment part.
 * @template {MixinBase} T
 * @param {T} Base
 */
export default function AbilityEquipmentPart(Base) {
  /**
   * Relevant wiki pages:
   * - [Granting](https://wiki.teriock.com/index.php/Property:Granting)
   *
   * @mixin
   * @implements {Teriock.Models.AbilityEquipmentPartData}
   * @property {TeriockActiveEffect<"ability">} parent
   */
  class AbilityEquipmentPart
    extends /** @type {InitializedDataModel<T, Teriock.Models.AbilityEquipmentPartData>} */ (Base)
  {
    /** @inheritDoc */
    static defineSchema() {
      return Object.assign(super.defineSchema(), {
        consumeSource: new fields.BooleanField({ info: "property:granting" }),
        grantOnly: new fields.BooleanField({ info: "property:granting" }),
        grantUse: new fields.BooleanField({ info: "property:granting" }),
      });
    }

    /**
     * On use icon (when ability is granted by equipment and can be toggled to activate only on use).
     * @returns {Teriock.Embeds.EmbedIcon}
     */
    get grantUseIcon() {
      return {
        action: "toggleGrantUseDoc",
        icon: this.grantUse
          ? TERIOCK.DISPLAY.icons.manifest.ability.onUse
          : TERIOCK.DISPLAY.icons.manifest.ability.notOnUse,
        tooltip: this.grantUse
          ? _loc("TERIOCK.SYSTEMS.Ability.USAGE.onlyOnUse")
          : _loc("TERIOCK.SYSTEMS.Ability.USAGE.alwaysActive"),
        visible: this.parent.isEditable && this.isArmamentChild,
        onClick: async (_ev, doc) => {
          if (doc === this.parent.parent) { await this.parent.update({ "system.grantUse": !this._source.grantUse }); }
        },
      };
    }

    /**
     * Whether this is on an armament.
     * @returns {boolean}
     */
    get isArmamentChild() {
      return Boolean(this.parent.parent?.metadata.tags.armament);
    }

    /** @inheritDoc */
    get isReference() {
      return this.grantUse || super.isReference;
    }

    /** @inheritDoc */
    get tagIcon() {
      if (this.isArmamentChild && this.grantUse) { return this.grantUseIcon; }
      return super.tagIcon;
    }

    /** @inheritDoc */
    getEmbedContextMenuEntries(doc) {
      const entries = super.getEmbedContextMenuEntries(doc);
      entries.push({
        group: "control",
        icon: makeIcon(TERIOCK.DISPLAY.icons.manifest.ability.scroll, "contextMenu"),
        label: _loc("TERIOCK.SYSTEMS.Ability.EMBED.makeScroll"),
        visible: Boolean(
          this.parent.parent?.isOwner && this.provisions.has("spell") && doc !== this.parent
            && (!doc?.actor || doc?.actor?.sheet?.isEditable),
        ),
        onClick: async () => {
          const data = await this.toScroll();
          const op = { keepEmbeddedIds: true, renderSheet: true };
          if (doc?.actor?.documentName === "Actor" && doc?.actor?.uuid === this.actor?.uuid) {
            this.actor.createEmbeddedDocuments("Item", [data], op);
            if (this.actor.sheet?.rendered) {
              this.actor.sheet.changeTab("inventory", "primary");
            }
          } else {
            TeriockItem.create(data, op);
            ui.items?.activate();
          }
        },
      });
      return entries;
    }

    /** @inheritDoc */
    getLocalRollData() {
      return Object.assign(super.getLocalRollData(), {
        "grant.only": Number(this.grantOnly),
        "grant.use": Number(this.grantUse),
      });
    }

    /** @inheritDoc */
    prepareDescriptionData() {
      super.prepareDescriptionData();
      const uuid = this.parent.parent?.uuid;
      for (
        const [key, active] of Object.entries({
          consumeSource: this.consumeSource,
          grantOnly: this.isArmamentChild && this.grantOnly,
          grantUse: this.isArmamentChild && this.grantUse,
        })
      ) {
        if (active) {
          this.appendToDescription(
            key,
            _loc(`TERIOCK.SYSTEMS.Ability.PANELS.${key}.${uuid ? "text" : "noParent"}`, { uuid }),
          );
        }
      }
    }

    /**
     * Data that represents this ability as a scroll.
     * @param {object} [data] - Optional data to mutate the created scroll.
     * @param {Slug} [equipmentType="scroll"] - A chosen equipment type to make.
     * @returns {Promise<object>}
     */
    async toScroll(data = {}, equipmentType = "scroll") {
      const reference = (await fromIdentifier(`equipment:${equipmentType}`))?.toObject(true)
        || { system: { equipmentType }, type: "equipment" };
      let img;
      if (equipmentType.toLowerCase() === "scroll") {
        if (this.elements.size === 1) {
          img = TERIOCK.DISPLAY.thumbnails.manifest.consumable[`${this.elements.first()}SpellScroll`];
        }
        img ??= TERIOCK.DISPLAY.thumbnails.manifest.consumable.celestialSpellScroll;
      }
      const effects = [this.parent.toObject()];
      effects[0].system.grantUse = true;
      let out = foundry.utils.mergeObject(reference, {
        name: _loc("TERIOCK.SYSTEMS.Ability.DIALOG.MakeScroll.name", {
          spell: this.parent.fullName,
          type: getName(`equipment:${equipmentType}`),
        }),
        system: {
          consumption: { enabled: true },
          description: _loc("TERIOCK.SYSTEMS.Ability.DIALOG.MakeScroll.description", { id: effects[0]._id }),
          kind: "enchanted",
          needsAttunement: false,
          quantity: { value: 1 },
          slug: `${equipmentType}-of-${this.slug}`,
        },
      });
      if (img) { out.img = img; }
      out = foundry.utils.mergeObject(out, data);
      out.effects ??= [];
      out.effects.push(...effects);
      return out;
    }
  }

  return AbilityEquipmentPart;
}
