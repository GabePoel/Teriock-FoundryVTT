import { TeriockTextEditor } from "../../../applications/ux/_module.mjs";
import { deathBagSchema } from "../../../data/fields/tools/builders.mjs";
import { BaseRoll } from "../../../dice/rolls/_module.mjs";
import { DocumentExecution } from "../../abstract/_module.mjs";

/**
 * Pull from the Death Bag.
 *
 * Relevant wiki pages:
 * - [Death Bag](https://wiki.teriock.com/index.php?title=Core:Death_Bag)
 */
export default class DeathBagExecution extends DocumentExecution {
  /** @inheritDoc */
  static defineSchema() {
    return Object.assign(super.defineSchema(), deathBagSchema());
  }

  /** @type {string} */
  content = "";

  /** @type {number} */
  pulledCount = 0;

  /** @type {Record<Teriock.Keys.DeathBagStoneColor, number>} */
  pulledStones;

  /** @type {string[]} */
  startingStoneLabels = [];

  /** @type {number} */
  toPullCount = 0;

  /** @inheritDoc */
  get _dialogButtons() {
    return [{
      action: "confirm",
      default: true,
      icon: TERIOCK.DISPLAY.icons.manifest.execution.deathBag,
      label: "TERIOCK.DEATH_BAG.MakePull",
      name: "makePull",
    }];
  }

  /**
   * @inheritDoc
   * @remarks Intentionally does not include parent paths.
   */
  get _formPaths() {
    return ["pull", ...game.settings.get("teriock", "deathBagStoneColors").map(color => `stones.${color}`)];
  }

  /** @inheritDoc */
  get chatData() {
    return foundry.utils.mergeObject(super.chatData, { content: this.content });
  }

  /** @inheritDoc */
  get executionNames() {
    return [...super.executionNames, "DeathBag"];
  }

  /**
   * An icon for this execution to show in dialogs.
   * @returns {string}
   */
  get icon() {
    return TERIOCK.DISPLAY.icons.manifest.execution.deathBag;
  }

  /** @returns {Identifier} */
  get journalEntryPageIdentifier() {
    return "core:death-bag";
  }

  /**
   * A name for this execution to show in dialogs.
   * @returns {string}
   */
  get name() {
    return _loc("TERIOCK.DEATH_BAG.DeathBag");
  }

  /** @inheritDoc */
  async _buildChips() {
    this.chips.push({
      icon: teriock.data.systems.cards.StoneSystem.metadata.icon,
      label: _loc("TERIOCK.DEATH_BAG.PulledStones", { count: this.toPullCount }),
      tooltip: "TERIOCK.DEATH_BAG.DeathBag",
    });
  }

  /** @inheritDoc */
  async _buildPanels() {
    this.panels = [];
    let outcome = "";
    switch (this.pulledStones.black ?? 0) {
      case 1:
        outcome = _loc("TERIOCK.DEATH_BAG.OUTCOMES.1");
        break;
      case 2:
        outcome = _loc("TERIOCK.DEATH_BAG.OUTCOMES.2");
        break;
      case 3:
        outcome = _loc("TERIOCK.DEATH_BAG.OUTCOMES.3");
        break;
      default:
        break;
    }
    /** @type {Teriock.Panels.PanelParts} */
    const resultPanel = {
      blocks: [{
        italic: true,
        text: _loc("TERIOCK.DEATH_BAG.DescriptionText"),
        title: _loc("TERIOCK.COMMON.Description"),
      }, { text: outcome, title: _loc("TERIOCK.DEATH_BAG.Outcome") }],
      chips: this.startingStoneLabels.map(label => ({
        icon: teriock.data.systems.cards.StoneSystem.metadata.icon,
        label,
        tooltip: "TERIOCK.DEATH_BAG.InitialStones",
      })),
      icon: TERIOCK.DISPLAY.icons.manifest.execution.deathBag,
      img: TERIOCK.DISPLAY.thumbnails.manifest.misc.deathBag,
      name: _loc("TERIOCK.DEATH_BAG.DeathBag"),
    };
    this.panels.push(resultPanel);
  }

  /** @inheritDoc */
  async _buildRolls() {
    const rollData = this.getRollData();
    this.toPullCount = Math.floor(Math.max(await BaseRoll.getValue(this.pull, rollData), 0));
    /** @type {Record<Teriock.Keys.DeathBagStoneColor, number>} */
    const startingStones = {};
    /** @type {Record<Teriock.Keys.DeathBagStoneColor, number>} */
    const pulledStones = {};
    /** @type {Teriock.Keys.DeathBagStoneColor[]} */
    const bag = [];
    let totalStonesCount = 0;
    this.startingStoneLabels = [];
    for (const color of game.settings.get("teriock", "deathBagStoneColors")) {
      startingStones[color] = Math.floor(Math.max(await BaseRoll.getValue(this.stones[color], rollData), 0));
      totalStonesCount += startingStones[color];
      pulledStones[color] = 0;
      this.startingStoneLabels.push(
        _loc("TERIOCK.FORMAT.ValuedName", {
          name: TERIOCK.CONFIG.deathBag.stones[color]?.label,
          value: startingStones[color],
        }),
      );
    }
    if (totalStonesCount > 99) {
      ui.notifications.error("TERIOCK.DEATH_BAG.MaxStones", { format: { count: totalStonesCount }, localize: true });
      return false;
    }
    for (const color of Object.keys(startingStones)) {
      for (let i = 0; i < startingStones[color]; i++) { bag.push(color); }
    }
    this.startingStoneLabels.push(_loc("TERIOCK.DEATH_BAG.Total", { count: bag.length }));
    if (bag.length < this.toPullCount) {
      ui.notifications.error("TERIOCK.DEATH_BAG.CannotPull", {
        format: { bagCount: bag.length, toPullCount: this.toPullCount },
        localize: true,
      });
      return false;
    }
    this.pulledCount = 0;
    while (this.pulledCount < this.toPullCount) {
      this.pulledCount++;
      const roll = new BaseRoll(`1d${bag.length}`, {});
      await roll.evaluate();
      const pulledColor = bag.splice(roll.total - 1, 1)[0];
      pulledStones[pulledColor] = pulledStones[pulledColor] + 1;
    }
    this.pulledStones = pulledStones;
    this.content = await TeriockTextEditor.renderTemplate("teriock/ui/death-bag", {
      pulledCount: this.pulledCount,
      pulledStones: this.pulledStones,
    });
  }

  /**
   * @inheritDoc
   * @param {Teriock.Execution.ConstructionOptions<Teriock.Execution.ExecutionOptions>} [options]
   */
  _configure(options = {}) {
    super._configure(options);
    const defaultMessageMode = game.settings.get("teriock", "deathBagMessageMode");
    if (defaultMessageMode) {
      this._messageMode = options.messageMode ?? defaultMessageMode;
    }
  }

  /**
   * @inheritDoc
   * @param {Record<string, any>} data
   * @param {Teriock.Execution.ConstructionOptions<Teriock.Execution.ExecutionOptions>} [options]
   * @returns {Record<string, any>}
   */
  _initializeSource(data, options = {}) {
    const actor = this._resolveActor(options);
    data.pull ??= actor?.system.deathBag.pull ?? "10";
    data.stones ??= Object.fromEntries(
      Object.keys(TERIOCK.CONFIG.deathBag.stones).map(color => [color, actor?.system.deathBag.stones[color] ?? "0"]),
    );
    return super._initializeSource(data, options);
  }
}
