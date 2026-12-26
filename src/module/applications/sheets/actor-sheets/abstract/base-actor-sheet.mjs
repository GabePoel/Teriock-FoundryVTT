import { mixClasses } from "../../../../utils/_module.mjs";
import { BaseDocumentSheetMixin } from "../../../api/_module.mjs";
import { HackStatApplicationMixin } from "../../../mixins/_module.mjs";
import { TeriockDragDrop } from "../../../ux/_module.mjs";
import { CommonSheetMixin, InventoryManagementSheetMixin } from "../../mixins/_module.mjs";

const { ActorSheetV2 } = foundry.applications.sheets;
const { HandlebarsApplicationMixin } = foundry.applications.api;

/**
 * @import { ApplicationConfiguration } from "@client/applications/_types.mjs";
 */

/**
 * Base actor sheet.
 * @extends {ActorSheetV2}
 * @mixes HandlebarsApplication
 * @mixes HackStatApplication
 * @mixes BaseDocumentSheet
 * @mixes CommonSheet
 * @mixes InventoryManagementSheet
 * @property {TeriockActor} actor
 * @property {TeriockActor} document
 */
export default class BaseActorSheet
  extends mixClasses(
    ActorSheetV2,
    HandlebarsApplicationMixin,
    HackStatApplicationMixin,
    BaseDocumentSheetMixin,
    CommonSheetMixin,
    InventoryManagementSheetMixin,
  )
{
  /** @type {Partial<ApplicationConfiguration & Teriock.Sheet._ActorSheetConfiguration>} */
  static DEFAULT_OPTIONS = {
    classes: ["unpadded", "actor"],
    form: { submitOnChange: true },
    teriock: { startLocked: false, tabHeaders: true },
    window: { contentClasses: ["actor-window"] },
  };

  /** @inheritDoc */
  async _onDragOver(event) {
    await super._onDragOver(event);
    if (event.dataTransfer.dropEffect === "none" || this._fieldDropTarget(event)) { return; }
    const droppedType = TeriockDragDrop.payload?.document?.type;
    const { PARTS, PREVIEWS, TABS } = this.constructor;
    const tab = TABS.primary.tabs.find(({ id }) =>
      (PARTS[id]?.teriock?.previews ?? []).some(preview => PREVIEWS[preview]?.types?.includes(droppedType))
    );
    if (tab) { this._revealDragTab(tab.id, "primary"); }
  }

  /** @inheritDoc */
  async _prepareContext(options = {}) {
    return Object.assign(await super._prepareContext(options), {
      displayFields: await this._prepareTextFields(),
      tabHeaders: foundry.utils.getProperty(this, "options.teriock.tabHeaders"),
    });
  }

  /** @inheritDoc */
  async _preparePartContext(partId, context, options) {
    context = await super._preparePartContext(partId, context, options);
    context.tab = context.tabs?.[partId];
    return context;
  }

  /** @inheritDoc */
  _prepareTabs(group) {
    const tabs = super._prepareTabs(group);
    const tips = Object.groupBy(this.document.system.getVisibleTips("sheets"), tip => tip.tab ?? "details");
    const highlight = game.settings.get("teriock", "highlightTabTips");
    for (const tab of Object.values(tabs)) {
      tab.tips = tips[tab.id];
      if (tab.tips && highlight) { tab.cssClass = [tab.cssClass, "attention"].filterJoin(" "); }
    }
    return tabs;
  }
}
