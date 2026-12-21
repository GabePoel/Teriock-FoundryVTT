import { mergeMetadata } from "../../../../utils/_module.mjs";
import { permissionField } from "../../../fields/tools/builders.mjs";
import { Panel } from "../../../pseudo-documents/_module.mjs";
import InventorySystem from "../inventory-system.mjs";

const { fields } = foundry.data;

/**
 * Party-specific actor data model.
 * @extends {InventorySystem}
 */
export default class PartySystem extends InventorySystem {
  /** @inheritDoc */
  static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.PARTY"];

  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, {
    icon: TERIOCK.DISPLAY.icons.manifest.document.party,
    img: TERIOCK.DISPLAY.thumbnails.manifest.document.party,
    labelPlural: "TYPES.Actor.parties",
    type: "party",
  });

  /** @inheritDoc */
  static defineSchema() {
    return Object.assign(super.defineSchema(), {
      members: new fields.SetField(new fields.ForeignDocumentField(foundry.documents.BaseActor, { idOnly: true })),
      permissions: new fields.SchemaField({
        fluencies: permissionField({ initial: CONST.DOCUMENT_OWNERSHIP_LEVELS.LIMITED }),
        members: permissionField(),
        tradecrafts: permissionField(),
      }),
    });
  }

  /**
   * The playable actors in this party sorted by name.
   * @returns {TeriockActor[]}
   */
  get actors() {
    const actors = Array.from(this.members, id => game.actors.get(id)).filter(actor => actor?.system.metadata.playable);
    return actors.sort((a, b) => a.name.localeCompare(b.name, game.i18n.lang));
  }

  /** @inheritDoc */
  async _preUpdate(changes, options, user) {
    const yes = await super._preUpdate(changes, options, user);
    if (yes === false) { return false; }
    if (!user.isGM && foundry.utils.hasProperty(changes, "system.permissions")) { return false; }
  }

  /**
   * Add an actor to this party.
   * @param {TeriockActor} actor
   * @returns {Promise<void>}
   */
  async addMember(actor) {
    if (!this.canAddMember(actor)) { return; }
    await this.parent.update({ "system.members": [...this.members, actor.id] });
  }

  /**
   * Whether an actor can be added to this party.
   * @param {TeriockActor} actor
   * @returns {boolean}
   */
  canAddMember(actor) {
    return Boolean(actor?.system.metadata.playable) && !actor.inCompendium && !this.members.has(actor.id);
  }

  /** @inheritDoc */
  async getPanelParts() {
    const parts = await super.getPanelParts();
    parts.associations.unshift(
      Panel.toAssociation(
        this.getVisibleActors("members"),
        "TERIOCK.ACTOR.TABS.members",
        TERIOCK.DISPLAY.icons.manifest.document.pc,
      ),
    );
    return parts;
  }

  /**
   * The actors in this party that the current user can see for some reason.
   * @param {"fluencies"|"members"|"tradecrafts"} reason
   * @returns {TeriockActor[]}
   */
  getVisibleActors(reason) {
    return this.actors.filter(actor => actor.testUserPermission(game.user, this.permissions[reason]));
  }

  /**
   * Remove an actor from this party.
   * @param {TeriockActor} actor
   * @returns {Promise<void>}
   */
  async removeMember(actor) {
    await this.parent.update({ "system.members": Array.from(this.members.difference(new Set([actor.id]))) });
  }
}
