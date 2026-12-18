import { mergeMetadata } from "../../../../utils/_module.mjs";
import { Panel } from "../../../pseudo-documents/_module.mjs";
import InventorySystem from "../inventory-system.mjs";

const { fields } = foundry.data;

/**
 * Party-specific actor data model.
 * @extends {InventorySystem}
 */
export default class PartySystem extends InventorySystem {
  /** @inheritDoc */
  static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.SYSTEMS.Party"];

  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, {
    icon: TERIOCK.DISPLAY.icons.manifest.document.party,
    img: TERIOCK.DISPLAY.thumbnails.manifest.document.party,
    type: "party",
  });

  /** @inheritDoc */
  static defineSchema() {
    return Object.assign(super.defineSchema(), {
      memberPermission: new fields.NumberField({
        choices: Object.fromEntries(
          ["NONE", "LIMITED", "OBSERVER", "OWNER"].map(k => [CONST.DOCUMENT_OWNERSHIP_LEVELS[k], `OWNERSHIP.${k}`]),
        ),
        initial: CONST.DOCUMENT_OWNERSHIP_LEVELS.LIMITED,
        integer: true,
        nullable: false,
        required: true,
      }),
      members: new fields.SetField(new fields.ForeignDocumentField(foundry.documents.BaseActor, { idOnly: true })),
    });
  }

  /**
   * The playable actors in this party that the current user can see sorted by name.
   * @returns {TeriockActor[]}
   */
  get actors() {
    const actors = Array.from(this.members, id => game.actors.get(id)).filter(actor =>
      actor?.system.metadata.playable && actor.testUserPermission(game.user, this.memberPermission)
    );
    return actors.sort((a, b) => a.name.localeCompare(b.name, game.i18n.lang));
  }

  /** @inheritDoc */
  async _preUpdate(changes, options, user) {
    const yes = await super._preUpdate(changes, options, user);
    if (yes === false) { return false; }
    if (!user.isGM && foundry.utils.hasProperty(changes, "system.memberPermission")) { return false; }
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
      Panel.toAssociation(this.actors, "TERIOCK.SHEETS.Actor.TABS.members", TERIOCK.DISPLAY.icons.manifest.document.pc),
    );
    return parts;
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
