import { mixClasses } from "../../utils/_module.mjs";
import BaseExecution from "../abstract/base-execution/base-execution.mjs";
import { CommandsExecutionMixin } from "../mixins/_module.mjs";

const { fields } = foundry.data;

/**
 * Execution that rolls one or more commands.
 * @extends {BaseExecution}
 * @mixes CommandsExecution
 * @property {object} commandOptions
 * @property {boolean} toDebt
 */
export default class DealCommandExecution extends mixClasses(BaseExecution, CommandsExecutionMixin) {
  /** @inheritDoc */
  static defineSchema() {
    return Object.assign(super.defineSchema(), {
      commandOptions: new fields.ObjectField(),
      toDebt: new fields.BooleanField(),
    });
  }

  /** @inheritDoc */
  get _dialogDocuments() {
    const docs = super._dialogDocuments ?? [];
    if (this._document) {
      docs.unshift({
        document: this._document,
        label: _loc(`TYPES.${this._document.documentName}.${this._document.type}`),
      });
    }
    return docs;
  }

  /** @inheritDoc */
  get _formPaths() {
    const paths = super._formPaths;
    if (this.commands.some(c => TERIOCK.CONFIG.command[c]?.numeric?.options?.includes("toDebt"))) {
      paths.push("toDebt");
    }
    return paths;
  }

  /** @inheritDoc */
  get name() {
    return _loc("TERIOCK.DIALOGS.Boost.title");
  }

  /** @inheritDoc */
  get rollOptions() {
    return Object.assign(super.rollOptions, { commandOptions: { ...this.commandOptions, toDebt: this.toDebt } });
  }

  /**
   * @inheritDoc
   * @param {Teriock.Execution.ConstructionOptions<Teriock.Execution.CommandsExecutionOptions>} [options]
   */
  _configure(options = {}) {
    super._configure(options);
    /** @type {TeriockDocument|null} */
    this._document = options.document ?? null;
  }

  /**
   * @inheritDoc
   * @param {Record<string, any>} data
   * @param {Teriock.Execution.ConstructionOptions<Teriock.Execution.CommandsExecutionOptions>} [options]
   * @returns {Record<string, any>}
   */
  _initializeSource(data, options = {}) {
    data.formula ??= "0";
    data.toDebt ??= Boolean(data.commandOptions?.toDebt);
    return super._initializeSource(data, options);
  }
}
