import { checkActors, checkScene, checkTokens, mergeMetadata, toClass } from "../../../../../utils/_module.mjs";
import { BasePseudoDocument } from "../../../abstract/_module.mjs";

const { fields } = foundry.data;

export default class BaseActivation extends BasePseudoDocument {
  /**
   * @inheritDoc
   * @type {Teriock.Metadata.ActivationMetadata}
   */
  static metadata = mergeMetadata(super.metadata, {
    check: null,
    documentName: "Activation",
    reversible: true,
    typed: true,
  });

  /** @inheritDoc */
  static defineSchema() {
    return Object.assign(super.defineSchema(), {
      display: new fields.SchemaField({
        classes: new fields.SetField(new fields.StringField()),
        icon: new fields.StringField(),
        label: new fields.StringField(),
        tooltip: new fields.StringField(),
      }),
    });
  }

  /** @type {TeriockActor[]} */
  #actors;

  /** @type {PointerEvent} */
  #event;

  /** @type {TeriockActor[]} */
  #tokens;

  /**
   * Run one of this activation's actions and notify if it succeeds.
   * @param {"primary"|"secondary"} action
   * @returns {Promise<*>}
   */
  async #act(action) {
    if (!this.#check()) { return; }
    const result = await this[`_${action}Action`]();
    if (result) { this._notify(action, result); }
    return result;
  }

  /**
   * Whether what this activation needs exists.
   * @returns {boolean}
   */
  #check() {
    switch (this.metadata.check) {
      case "actors":
        return this.checkActors();
      case "scene":
        return checkScene();
      case "tokens":
        return this.checkTokens();
      default:
        return true;
    }
  }

  /**
   * Whether an actor is valid.
   * @param {TeriockActor} actor
   * @returns {boolean}
   */
  #checkValidActor(actor) {
    let valid = true;
    if (this.onlyPlayable) { valid &&= actor.system.metadata.playable; }
    if (this.onlyArmaments) { valid &&= actor.system.metadata.childTypes.includes("equipment"); }
    return valid;
  }

  /**
   * Filter to only the valid actors.
   * @param {TeriockActor[]} actors
   * @returns {TeriockActor[]}
   */
  #filterActors(actors) {
    return actors.filter(a => this.#checkValidActor(a));
  }

  /**
   * @inheritDoc
   * @returns {TeriockActor|null}
   */
  get actor() {
    const actor = this.getNearestDocument()?.speakerActor;
    return actor && this.#checkValidActor(actor) ? actor : null;
  }

  /**
   * Actors to affect when this button is activated.
   * @returns {TeriockActor[]}
   */
  get actors() {
    return this.#filterActors(this.#actors ?? this.selectedActors);
  }

  /**
   * Actors to affect when this button is activated.
   * @param {TeriockActor[]} actors
   */
  set actors(actors) {
    this.#actors = actors;
  }

  /**
   * Classes for a button made from this.
   * @returns {string}
   */
  get cssClass() {
    return toClass(this.display.classes);
  }

  /**
   * The event activating this.
   * @returns {PointerEvent|{}}
   */
  get event() {
    return this.#event ?? {};
  }

  /**
   * The event activating this.
   * @param {PointerEvent} event
   */
  set event(event) {
    this.#event = event;
  }

  /** @inheritDoc */
  get label() {
    return this.display.label || super.label;
  }

  /**
   * Whether to restrict to Actors that can have armaments only.
   */
  get onlyArmaments() {
    return false;
  }

  /**
   * Whether to restrict to playable Actors only.
   */
  get onlyPlayable() {
    return false;
  }

  /**
   * Whether this activation's secondary action reverses its primary action.
   * @returns {boolean}
   */
  get reversible() {
    return this.metadata.reversible;
  }

  /**
   * Currently selected actors.
   * @returns {TeriockActor[]}
   */
  get selectedActors() {
    return this.#filterActors(game.actors.selected);
  }

  /**
   * Currently selected tokens.
   * @returns {TeriockToken[]}
   */
  get selectedTokens() {
    return game.canvas?.tokens?.controlled ?? [];
  }

  /**
   * Currently targeted actors.
   * @returns {(TeriockActor|null)[]}
   */
  get targetedActors() {
    return this.#filterActors(this.targetedTokens.map(t => t.actor).filter(Boolean));
  }

  /**
   * Currently targeted tokens.
   * @returns {TeriockToken[]}
   */
  get targetedTokens() {
    return Array.from(this.user.targets);
  }

  /**
   * The token that used this.
   * @returns {TeriockTokenDocument|null}
   */
  get token() {
    return this.getNearestDocument()?.speakerToken ?? this.actor?.defaultToken?.document ?? null;
  }

  /**
   * Token documents to affect when this button is activated.
   * @returns {TeriockTokenDocument[]}
   */
  get tokenDocuments() {
    return this.tokens.map(t => t.document).filter(Boolean);
  }

  /**
   * Tokens to affect when this button is activated.
   * @returns {TeriockToken[]}
   */
  get tokens() {
    return this.#tokens ?? this.selectedTokens;
  }

  /**
   * Tokens to affect when this button is activated.
   * @param {TeriockToken[]} tokens
   */
  set tokens(tokens) {
    this.#tokens = tokens;
  }

  /**
   * A tooltip for this activation's button to display.
   * @returns {string}
   */
  get tooltip() {
    return this.display.tooltip || "";
  }

  /** @inheritDoc */
  get typeIcon() {
    return this.display.icon || super.typeIcon;
  }

  /**
   * The user that activated this button.
   * @returns {TeriockUser}
   */
  get user() {
    return game.user;
  }

  /**
   * Whether this activation should be visible to current user.
   * @returns {boolean}
   */
  get visible() {
    return true;
  }

  /**
   * Notify that an action succeeded.
   * @param {"primary"|"secondary"} _action
   * @param {*} _result
   */
  _notify(_action, _result) {}

  /**
   * Code that runs when this button is left-clicked. A falsy result means nothing happened.
   * @returns {Promise<*>}
   */
  async _primaryAction() {}

  /**
   * Code that runs when this button is right-clicked. A falsy result means nothing happened.
   * @returns {Promise<*>}
   */
  async _secondaryAction() {}

  /**
   * Whether this activation has actors.
   * @returns {boolean}
   */
  checkActors() {
    return checkActors(this.actors);
  }

  /**
   * Whether this activation has tokens.
   * @returns {boolean}
   */
  checkTokens() {
    return checkTokens(this.tokens);
  }

  /**
   * Run this activation's primary action.
   * @returns {Promise<*>}
   */
  async primaryAction() {
    return this.#act("primary");
  }

  /**
   * Run this activation's secondary action.
   * @returns {Promise<*>}
   */
  async secondaryAction() {
    if (!this.reversible) {
      ui.notifications.warn("TERIOCK.ACTIVATIONS.Base.NOTIFICATIONS.irreversible", {
        format: { name: _loc(this.label) },
        localize: true,
      });
      return;
    }
    return this.#act("secondary");
  }
}
