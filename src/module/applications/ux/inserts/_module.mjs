import { default as collapsibleInsert } from "./collapsible-insert.mjs";
import { default as noteInserts } from "./note-inserts.mjs";
import { addCleanSectionsItem, default as sectionInserts } from "./section-inserts.mjs";

/**
 * @import { ProseMirrorDropDownConfig } from "@common/prosemirror/_types.mjs";
 * @import ProseMirrorMenu from "@common/prosemirror/menu.mjs";
 * @import * as hookEvents from "@client/hooks.mjs";
 */

const inserts = [collapsibleInsert, noteInserts, sectionInserts];

/**
 * Move Teriock inserts to better spots.
 * @param {ProseMirrorMenu} _menu
 * @param {Record<string, ProseMirrorDropDownConfig>} menus
 * @see {@link hookEvents.getProseMirrorMenuDropDowns}
 */
function moveInsertsMenus(_menu, menus) {
  const entries = menus.format?.entries ?? [];
  const index = entries.findIndex(e => e.action === "custom-inserts");
  if (index < 0) { return; }
  const custom = entries[index];
  const take = insert => custom.children.findSplice(c => c.action === insert.action);
  entries.find(e => e.action === "block").children.push(take(collapsibleInsert));
  const moved = [noteInserts, sectionInserts].map(take).filter(Boolean);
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
