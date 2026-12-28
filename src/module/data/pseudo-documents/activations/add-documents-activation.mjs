import { DocumentSelector } from "../../../applications/dialogs/_module.mjs";
import { mergeMetadata, mixClasses } from "../../../utils/_module.mjs";
import AddDocumentsAutomation from "../automations/add-documents-automation/add-documents-automation.mjs";
import ConstructionNode from "../construction-node/construction-node.mjs";
import { ConstructNodesPseudoDocumentMixin } from "../mixins/_module.mjs";
import { AutomationActivationFactory } from "./abstract/_module.mjs";

export default class AddDocumentsActivation
  extends mixClasses(AutomationActivationFactory(AddDocumentsAutomation), ConstructNodesPseudoDocumentMixin)
{
  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, { check: "actors", icon: TERIOCK.DISPLAY.icons.manifest.ui.apply });

  /** @inheritDoc */
  get label() {
    if (this.display.label) { return this.display.label; }
    const names = new Set(this.rootNodes.map(n => n.name));
    const name = names.size === 1 ? names.first() : null;
    return name && name !== _loc(ConstructionNode.typeLabel)
      ? _loc("TERIOCK.COMMON.ApplyNamed", { name })
      : _loc("TERIOCK.COMMON.Apply");
  }

  /** @inheritDoc */
  _notify(action) {
    const key = action === "primary"
      ? "TERIOCK.ACTIVATION.TYPES.addDocuments.NOTIFICATIONS.Added"
      : "TERIOCK.ACTIVATION.TYPES.addDocuments.NOTIFICATIONS.Removed";
    ui.notifications.success(key, { localize: true });
  }

  /** @inheritDoc */
  async _primaryAction() {
    const nodes = await this.getNodes();
    if (!nodes?.length) { return; }
    const operations = [];
    for (const actor of this.actors) {
      let targets = [actor];
      if (this.target === "armament") {
        targets = await DocumentSelector.selectMulti(actor.previewedTags.armament);
      }
      if (this.target === "item") {
        targets = await DocumentSelector.selectMulti(actor.previewed.filter(c => c.documentName === "Item"));
      }
      if (!targets) { return; }
      if (!targets.length) { continue; }
      for (const node of nodes) {
        const ops = await node.getAddChildrenOperations(targets, {
          actor,
          data: { "flags.teriock.createdBy": this.uuid },
        });
        operations.push(...ops.filter(Boolean));
      }
    }
    if (!operations.length) { return; }
    const results = await foundry.documents.modifyBatch(operations);
    const stacked = operations.some(o => o.teriock.stacked);
    if ((!results.length && !stacked) || results.some(r => !r?.length)) {
      ui.notifications.error("TERIOCK.ACTIVATION.TYPES.addDocuments.NOTIFICATIONS.NotAdded", { localize: true });
      return;
    }
    return results;
  }

  /** @inheritDoc */
  async _secondaryAction() {
    const toDelete = [];
    for (const a of this.actors) {
      const children = await a.children.getContents();
      if (this.target === "armament") {
        for (const armament of a.previewedTags.armament) {
          children.push(...(await armament.children.getContents()));
        }
      }
      if (this.target === "item") {
        for (const item of a.items.contents) { children.push(...(await item.children.getContents())); }
      }
      toDelete.push(...children.filter(c => c.getFlag("teriock", "createdBy") === this.uuid));
    }
    const batches = new Map();
    for (const doc of toDelete) {
      if (!doc.parent?.getDeleteChildDocumentsOperation) { continue; }
      const key = `${doc.parent.uuid}.${doc.documentName}`;
      if (!batches.has(key)) {
        batches.set(key, { documentName: doc.documentName, ids: new Set(), parent: doc.parent });
      }
      batches.get(key).ids.add(doc.id);
    }
    const operations = Array.from(batches.values()).map(({ documentName, ids, parent }) =>
      parent.getDeleteChildDocumentsOperation(documentName, Array.from(ids), { teriock: { interactive: true } })
    ).filter(Boolean);
    if (!operations.length) { return; }
    const results = await foundry.documents.modifyBatch(operations);
    if (!results.length || results.some(r => !r?.length)) {
      ui.notifications.error("TERIOCK.ACTIVATION.TYPES.addDocuments.NOTIFICATIONS.NotRemoved", { localize: true });
      return;
    }
    return results;
  }

  /** @inheritDoc */
  getLocalRollData() {
    const statuses = this.constructionNodes.contents.flatMap(n => Array.from(n.data?.statuses ?? []));
    return Object.assign(
      super.getLocalRollData(),
      ...statuses.map(status => game.teriock.commands.getRollData("apply", { status })),
    );
  }
}
