import { TeriockTextEditor } from "../_module.mjs";

/**
 * @import ProseMirrorMenu from "@common/prosemirror/menu.mjs";
 * @import * as hookEvents from "@client/hooks.mjs";
 */

/** @type {ProseMirrorInsert} */
const sectionInserts = {
  action: "teriock.sections",
  title: "TERIOCK.EDITOR.Sections",
  get children() {
    const children = [];
    const groups = {};
    for (const [key, entry] of Object.entries(TERIOCK.CONFIG.section)) {
      if (entry.derived) { continue; }
      const insert = {
        action: `teriock.section-${key}`,
        html: `<section class="teriock-section" data-section="${key}">`
          + `<selection><p>Add text here.</p></selection></section>`,
        title: entry.label,
      };
      if (!entry.group) {
        children.push(insert);
        continue;
      }
      if (!groups[entry.group]) {
        groups[entry.group] = {
          action: `teriock.sections-${entry.group}`,
          children: [],
          title: `TERIOCK.EDITOR.SECTION_GROUPS.${entry.group}`,
        };
        children.push(groups[entry.group]);
      }
      groups[entry.group].children.push(insert);
    }
    return children;
  },
};

export default sectionInserts;

/**
 * Add a stylesheet with the headings that sections show while being edited.
 */
export function addSectionHeadings() {
  const style = document.createElement("style");
  style.textContent = Object.entries(TERIOCK.CONFIG.section).map(([key, { label }]) =>
    `.ProseMirror section[data-section="${key}"]::before { content: "${CSS.escape(label)}"; }`
  ).join("\n");
  document.head.append(style);
}

/**
 * Add a button that cleans up the sections of the document being edited.
 * @param {ProseMirrorMenu} menu
 * @param {ProseMirrorMenuItem[]} items
 * @see {@link hookEvents.getProseMirrorMenuItems}
 */
export function addCleanSectionsItem(menu, items) {
  items.push({
    action: "teriock.clean-sections",
    icon: "<i class=\"fa-solid fa-broom fa-fw\"></i>",
    scope: menu.constructor._MENU_ITEM_SCOPES.TEXT,
    title: "TERIOCK.EDITOR.CleanSections",
    cmd: (state, dispatch) => {
      const { AllSelection, dom } = foundry.prosemirror;
      const html = TeriockTextEditor.cleanSections(dom.serializeString(state.doc.content));
      const doc = dom.parseString(html, state.schema);
      dispatch(state.tr.setSelection(new AllSelection(state.doc)).replaceSelectionWith(doc));
      return true;
    },
  });
}
