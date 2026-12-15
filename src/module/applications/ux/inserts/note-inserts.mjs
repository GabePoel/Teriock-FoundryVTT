/**
 * @import { ProseMirrorDropDownConfig } from "@common/prosemirror/_types.mjs";
 * @import ProseMirrorMenu from "@common/prosemirror/menu.mjs";
 * @import * as hookEvents from "@client/hooks.mjs";
 */

const title = (s) => s === "fanwar" ? "FanWar" : s.capitalize();

/** @type {ProseMirrorInsert} */
const noteInserts = {
  action: "teriock.notes",
  children: ["alternate", "error", "fanwar", "info", "morganti", "success", "warning"].map(level => {
    return {
      action: `teriock.note-${level}`,
      html: `<aside class="notification ${level} theme-dark"><selection>Add text here.</selection></aside>`,
      title: `TERIOCK.COMMON.${title(level)}`,
    };
  }),
  title: "TERIOCK.COMMON.Notes",
};

export default noteInserts;

/**
 * Move note inserts to the top of the format menu.
 * @param {ProseMirrorMenu} _menu
 * @param {Record<string, ProseMirrorDropDownConfig>} menus
 * @see {@link hookEvents.getProseMirrorMenuDropDowns}
 */
function moveNoteInsertsMenu(_menu, menus) {
  const entries = menus.format?.entries ?? [];
  const index = entries.findIndex(e => e.action === "custom-inserts");
  if (index < 0) { return; }
  const custom = entries[index];
  const notes = custom.children.findSplice(c => c.action === "teriock.notes");
  if (notes) { entries.splice(index, custom.children.length ? 0 : 1, notes); }
}
Hooks.on("getProseMirrorMenuDropDowns", moveNoteInsertsMenu);
