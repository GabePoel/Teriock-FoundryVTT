import { default as noteInserts } from "./note-inserts.mjs";
import { addCleanSectionsItem, default as sectionInserts } from "./section-inserts.mjs";

/**
 * @import { ProseMirrorDropDownConfig } from "@common/prosemirror/_types.mjs";
 * @import ProseMirrorMenu from "@common/prosemirror/menu.mjs";
 * @import * as hookEvents from "@client/hooks.mjs";
 */

const inserts = [noteInserts, sectionInserts];

/**
 * Move Teriock inserts to the top of the format menu.
 * @param {ProseMirrorMenu} _menu
 * @param {Record<string, ProseMirrorDropDownConfig>} menus
 * @see {@link hookEvents.getProseMirrorMenuDropDowns}
 */
function moveInsertsMenus(_menu, menus) {
  const entries = menus.format?.entries ?? [];
  const index = entries.findIndex(e => e.action === "custom-inserts");
  if (index < 0) { return; }
  const custom = entries[index];
  const moved = inserts.map(i => custom.children.findSplice(c => c.action === i.action)).filter(Boolean);
  entries.splice(index, custom.children.length ? 0 : 1, ...moved);
}

export { addSectionHeadings } from "./section-inserts.mjs";

/**
 * Register custom inserts.
 */
export function registerInserts() {
  CONFIG.TextEditor.inserts.push(...inserts);
  Hooks.on("getProseMirrorMenuDropDowns", moveInsertsMenus);
  Hooks.on("getProseMirrorMenuItems", addCleanSectionsItem);
}
