import { BaseRoll } from "../../dice/rolls/_module.mjs";
import { CompetenceModel } from "../models/_module.mjs";

const { fields } = foundry.data;

/**
 * Mixin for data models that run an execution.
 * @template {MixinBase} T
 * @param {T} Base
 */
export default function ExecutableDataMixin(Base) {
  /** @mixin */
  class ExecutableData extends Base {
    /**
     * The type of execution this runs.
     * @returns {typeof BaseExecution}
     */
    static get executionClass() {
      return teriock.executions.abstract.BaseExecution;
    }

    /** @inheritDoc */
    static defineSchema(...args) {
      return Object.assign(super.defineSchema(...args), {
        competence: new fields.EmbeddedDataField(CompetenceModel, {
          initial: () => ({ raw: this.metadata.initialCompetence ?? TERIOCK.CONST.COMPETENCE_LEVELS.NONE }),
        }),
      });
    }

    /**
     * Parse an event into execution data and options for this type.
     * @param {PointerEvent} event
     * @param {TeriockActiveEffect|TeriockActor|TeriockItem} [_source]
     * @returns {Teriock.Execution.ParsedEvent}
     */
    static parseEvent(event, _source) {
      return BaseRoll.parseEvent(event);
    }

    /** @inheritDoc */
    get _embedActions() {
      return Object.assign(super._embedActions ?? {}, {
        executeDoc: {
          readonly: true,
          primary: async (event, { relativeTo }) =>
            await this.execute({ actor: this.actor ?? relativeTo?.actor, event }),
          secondary: async (event, { relativeTo }) =>
            await this.execute({ actor: this.actor ?? relativeTo?.actor, event }),
        },
      });
    }

    /**
     * An icon that represents executing this.
     * @returns {string}
     */
    get executionIcon() {
      return TERIOCK.DISPLAY.icons.manifest.ui.dice;
    }

    /**
     * A label that represents executing this.
     * @returns {string}
     */
    get executionLabel() {
      return _loc("TERIOCK.EXECUTION.UseThis");
    }

    /**
     * Execute this without any hook or trigger calls.
     * @param {object} [data] - Execution schema data.
     * @param {object} [options] - Execution construction context.
     * @returns {Promise<void>}
     */
    async _execute(data = {}, options = {}) {
      options.actor ??= this.actor;
      options.source ??= this;
      await this.constructor.executionClass.create(data, options);
    }

    /**
     * Execute this.
     * @param {Teriock.Command.UseOptions} options
     * @returns {Promise<void>}
     */
    async execute(options = {}) {
      options.source ??= this.parent;
      const data = { ...options };
      if (options.event) {
        const parsed = this.constructor.parseEvent(options.event, options.source);
        Object.assign(data, parsed.data);
        Object.assign(options, parsed.options);
      }
      await this._execute(data, options);
    }

    /** @inheritDoc */
    getLocalRollData() {
      return Object.assign(super.getLocalRollData(), {
        c: this.competence?.value,
        fluent: Number(this.competence?.fluent),
        proficient: Number(this.competence?.proficient),
      });
    }
  }

  return ExecutableData;
}
