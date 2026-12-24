const { CompendiumCollection } = foundry.documents.collections;

/**
 * Cursed monkey patch so that subs don't get duplicated by the batched import process.
 * @category Hierarchy
 */
const importAll = CompendiumCollection.prototype.importAll;
CompendiumCollection.prototype.importAll = function(options = {}) {
  foundry.utils.setProperty(options, "teriock.dropSubs", true);
  return importAll.call(this, options);
};

/**
 * Another cursed monkey patch to make sure that developer packs only get shown in developer mode.
 */
const visible = Object.getOwnPropertyDescriptor(CompendiumCollection.prototype, "visible").get;
Object.defineProperty(CompendiumCollection.prototype, "visible", {
  configurable: true,
  get() {
    if (this.metadata.flags?.teriock?.developer && !game.settings.get("teriock", "developerMode")) { return false; }
    return visible.call(this);
  },
});

export default CompendiumCollection;
