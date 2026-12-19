import { prefixObject } from "../../utils/_module.mjs";
import { BaseExecution } from "../abstract/_module.mjs";

/**
 * Rolling an Affinity from an Actor.
 *
 * Relevant wiki pages:
 * - [Affinity keywords](https://wiki.teriock.com/index.php?title=Category:Affinity_keywords)
 *
 * @property {Affinity | null} affinity
 * @property {AffinityType} type
 * @property {string[]} wrappers
 */
export default class AffinityExecution extends BaseExecution {
  /** @inheritDoc */
  get _dialogDocuments() {
    const docs = super._dialogDocuments;
    if (this.source) { docs.unshift({ document: this.source, label: this.name }); }
    return docs;
  }

  /** @inheritDoc */
  get flavor() {
    return this.name;
  }

  /** @inheritDoc */
  get icon() {
    return TERIOCK.DISPLAY.icons.manifest.pseudoDocument.affinity;
  }

  /**
   * Prefers the image of the specific affinity rolled, falling back to the one for its type.
   * @returns {Teriock.System.ImageString}
   */
  get img() {
    return this.source?.img ?? TERIOCK.CONFIG.affinity.types[this.type]?.img;
  }

  /** @inheritDoc */
  get journalEntryPageIdentifier() {
    return this.source?.identifier ?? TERIOCK.CONFIG.affinity.types[this.type]?.identifier;
  }

  /** @inheritDoc */
  get name() {
    return _loc(TERIOCK.CONFIG.affinity.types[this.type]?.label ?? "");
  }

  /** @inheritDoc */
  async _buildPanels() {
    this.panels.push({
      _id: foundry.utils.randomID(),
      blocks: [{ text: this.journalEntryPage?.text?.content, title: this.name }],
      chips: [{ icon: this.icon, label: this.name, wrappers: this.wrappers }, {
        icon: this.icon,
        label: this.name,
        wrappers: [
          TERIOCK.CONFIG.affinity.types[this.type]?.hex
            ? _loc("TERIOCK.COMMON.Chosen")
            : _loc("TERIOCK.COMMON.Automatic"),
        ],
      }],
      collapsed: true,
      color: this.source?.color
        ?? foundry.utils.Color.from(TERIOCK.CONFIG.kind[TERIOCK.CONFIG.affinity.types[this.type]?.kind]?.color),
      icon: this.icon,
      img: this.img,
      label: _loc("DOCUMENT.Affinity"),
      name: this.name,
      uuid: this.journalEntryPage?.uuid,
    });
  }

  /**
   * @inheritDoc
   * @param {Teriock.Execution.ConstructionOptions<Teriock.Execution.AffinityExecutionOptions>} [options]
   */
  _configure(options = {}) {
    super._configure(options);
    this.type = options.type ?? this.source.type ?? "immunity";
    this.wrappers = options.wrappers
      ?? [
        this.source?.typeLabel,
        this.source?.categoryLabel,
        this.source?.name,
        this.source?.appliesToActor === false && this.source.subject.fullName,
      ].filter(Boolean);
  }

  /** @inheritDoc */
  async _postExecute() {
    const yes = await super._postExecute();
    if (yes === false) { return yes; }

    this.fireTrigger(this.type);
  }

  /** @inheritDoc */
  getRollData() {
    const armament = this.source?.getScope?.().armament;
    return Object.assign(super.getRollData(), prefixObject(armament?.system.getLocalRollData() ?? {}, "armament"));
  }
}
