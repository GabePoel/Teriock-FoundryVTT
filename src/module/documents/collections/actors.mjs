import { TeriockActor as ActorClass, TeriockChatMessage } from "../_module.mjs";

const { Actors } = foundry.documents.collections;

/**
 * @property {Record<ID<TeriockActor>, TeriockActor>} tokens
 */
export default class TeriockActors extends Actors {
  /**
   * All the actors which are designated as characters.
   * @returns {TeriockActor[]}
   */
  get characters() {
    return Array.from(new Set(game.users.map(u => u.character).filter(Boolean)));
  }

  /**
   * Get the default actor for the current user.
   * @returns {TeriockActor|null}
   */
  get default() {
    const speaker = TeriockChatMessage.getSpeaker();
    const candidates = [
      game.scenes.get(speaker.scene)?.tokens.get(speaker.token)?.actor,
      this.get(speaker.actor),
      game.user.character,
      ...(game.canvas?.tokens?.controlled.map(t => t.actor) ?? []),
      ui.activeWindow?.document?.actor,
      ...foundry.applications.instances.values().map(app => app?.document).filter(d => d instanceof ActorClass),
    ];
    return candidates.find(a => a?.isOwner) ?? null;
  }

  /**
   * All the currently relevant playable actors. They are either visible, PCs, explicitly set, or members of a relevant
   * party.
   * @returns {TeriockActor[]}
   */
  get relevant() {
    const pinned = Array.from(game.settings.get("teriock", "relevantActors"), id => this.get(id)).filter(Boolean);
    const actors = new Set([...this.characters, ...pinned, ...this.visible]);
    for (const actor of actors) {
      if (actor.type === "party") { actor.system.actors.forEach(member => actors.add(member)); }
    }
    return Array.from(actors).filter(actor => actor.system.metadata.playable);
  }

  /**
   * Selected actors that make their own rolls. If multiple actors are in the same group that shares rolls, only one
   * of those actors will make the roll.
   * @returns {TeriockActor[]}
   */
  get rollers() {
    const groups = new Set();
    return this.selected.filter(a => {
      const group = a.defaultCombatant?.group;
      if (!group?.system.canShareRolls) { return true; }
      if (groups.has(group)) { return false; }
      groups.add(group);
      return true;
    });
  }

  /**
   * Selected actors.
   * @returns {TeriockActor[]}
   */
  get selected() {
    const controlled = new Set((game.canvas?.tokens?.controlled ?? []).map(t => t?.actor).filter(Boolean));
    if (controlled.size) { return Array.from(controlled); }
    return this.default ? [this.default] : [];
  }

  /**
   * All the actors visible in the current scene.
   * @returns {TeriockActor[]}
   */
  get visible() {
    return Array.from(new Set(game.scenes.viewed?.tokens.map(token => token.actor).filter(Boolean) ?? []));
  }
}
