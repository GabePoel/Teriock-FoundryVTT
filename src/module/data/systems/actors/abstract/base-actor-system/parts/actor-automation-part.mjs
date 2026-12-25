/**
 * @import AbstractActorSystem from "../abstract-actor-system.mjs";
 * @import { BaseAutomation } from "../../../../../pseudo-documents/automations/abstract/_module.mjs";
 */

/**
 * Actor data model that handles {@link BaseAutomation} application during preparation.
 * @template {MixinBase<typeof AbstractActorSystem>} T
 * @param {T} Base
 */
export default function ActorAutomationPart(Base) {
  /**
   * @mixin
   * @property {TeriockActor} parent
   */
  class ActorAutomationPart extends Base {
    /**
     * Apply all competence automations to this actor's children.
     */
    #applyCompetenceAutomations() {
      let changed = true;
      while (changed) {
        changed = false;
        const levels = new Map();
        for (const a of this.automations.getTypeSync("changeCompetence", { active: true, isPassive: true })) {
          levels.set(
            a.identifier,
            Math.max(levels.get(a.identifier) ?? TERIOCK.CONST.COMPETENCE_LEVELS.NONE, a.competence.raw),
          );
        }
        for (const c of this.parent.modifiable?.contents ?? []) {
          const value = levels.get(c.identifier) ?? TERIOCK.CONST.COMPETENCE_LEVELS.NONE;
          if (value > c.system.competence.raw && c.override({ "system.competence.raw": value })) { changed = true; }
        }
      }
    }

    /**
     * Force children of this actor to be suppressed by suppress automations, behaviors, and incapabilities.
     */
    #applySuppressions() {
      const suppressions = [
        ...this.automations.getTypeSync("suppress", { active: true, isPassive: true }).map(a => a.suppression),
        ...Array.from(this.parent._cache.suppressBehaviors ?? [], b => b.system.suppression),
        ...this.affinities.getTypeSync("incapability", { active: true, isPassive: true }),
      ];
      if (!suppressions.length) { return; }
      for (const c of this.parent.modifiable?.contents ?? []) {
        if (suppressions.some(s => s.suppresses(c))) { c.system.forceSuppressed = true; }
      }
    }

    /**
     * Apply competence automations, suppress automations, suppress behaviors, and incapabilities to embedded children
     * during document preparation.
     */
    prepareChildAutomations() {
      this.#applySuppressions();
      this.#applyCompetenceAutomations();
    }
  }

  return ActorAutomationPart;
}
