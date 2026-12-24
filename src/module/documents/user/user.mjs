import { mixClasses } from "../../utils/_module.mjs";
import TeriockFolder from "../folder/folder.mjs";
import { BaseDocumentMixin } from "../mixins/_module.mjs";

const { User } = foundry.documents;

/**
 * @import { ContextMenuEntry } from "@client/applications/ux/context-menu.mjs";
 */

/**
 * The Teriock User implementation.
 * @extends {User}
 * @mixes BaseDocument
 */
export default class TeriockUser extends mixClasses(User, BaseDocumentMixin) {
  /** @inheritDoc */
  get typeIcon() {
    return "fas fa-user";
  }

  /** @inheritDoc */
  _onUpdate(changed, options, userId) {
    super._onUpdate(changed, options, userId);
    if (game.user.isActiveGM && ("color" in changed || "name" in changed)) { TeriockFolder.syncHotbarFolders(); }
  }

  /** @inheritDoc */
  async _preUpdate(changes, options, user) {
    const yes = await super._preUpdate(changes, options, user);
    if (yes === false) { return false; }

    // Only playable Actors can be set as characters.
    if (changes.character && !game.actors.get(changes.character)?.system.metadata.playable) { return false; }
  }
}

/**
 * Remove non-playable actors from the character choices.
 * @param {foundry.applications.sheets.UserConfig} _application
 * @param {HTMLElement} element
 */
function removeUnplayableCharacters(_application, element) {
  for (const option of element.querySelectorAll("select[name=character] option[value]:not([value=''])")) {
    if (!game.actors.get(option.value)?.system.metadata.playable) { option.remove(); }
  }
}
Hooks.on("renderUserConfig", removeUnplayableCharacters);
