const { Items } = foundry.documents.collections;

export default class TeriockItems extends Items {
  /** @inheritDoc */
  search(options) {
    return super.search(options).filter(i => !i.isSecret);
  }
}
