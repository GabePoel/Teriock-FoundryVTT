import DocumentSelector from "../../applications/dialogs/document-selector.mjs";
import { mixClasses } from "../../utils/_module.mjs";
import { BaseDocumentMixin } from "../mixins/_module.mjs";

const { TokenDocument } = foundry.documents;

/**
 * @import { ContextMenuEntry } from "@client/applications/ux/context-menu.mjs";
 * @import RegionBehavior from "@client/documents/region-behavior.mjs";
 */

/**
 * The Teriock TokenDocument implementation.
 * @extends {TokenDocument}
 * @mixes BaseDocument
 */
export default class TeriockTokenDocument extends mixClasses(TokenDocument, BaseDocumentMixin) {
  /**
   * @inheritDoc
   * @version 371
   */
  static async createCombatants(tokens, { combat } = {}) {
    combat ??= game.combats.viewed;
    if (!combat) {
      if (!game.user.isGM) { throw new Error(_loc("COMBAT.NoneActive")); }
      combat = await Combat.implementation.create({ active: true }, { render: false });
    }
    const addToCombat = t => t.getFlag("teriock", "addToCombat") === true;
    const summons = [...new Set(tokens.flatMap(t => t.getAllSummons(addToCombat)))].filter(s =>
      s.isOwner && (!s.hidden || game.user.isGM) && !tokens.includes(s) && !combat.getCombatantsByToken(s).length
    );
    if (summons.length) {
      const selected = game.settings.get("teriock", "confirmSummonsAddToCombat")
        ? await DocumentSelector.selectMulti(summons, {
          checked: summons.map(s => s.uuid),
          hint: _loc("TERIOCK.COMBAT.AddSummonsHint"),
          textKey: "summoner.name",
          title: _loc("TERIOCK.COMBAT.AddSummonsTitle"),
        })
        : summons;
      if (!selected) { return []; }
      tokens = [...tokens, ...selected];
    }
    return combat.addCombatants(
      [...new Set(tokens)].filter(t => !combat.getCombatantsByToken(t).length).map(t => ({
        actorId: t.actorId,
        hidden: t.hidden,
        sceneId: t.parent.id,
        tokenId: t.id,
      })),
    );
  }

  /**
   * @inheritDoc
   * @version 371
   */
  static async deleteCombatants(tokens, { combat } = {}) {
    combat ??= game.combats.viewed;
    const tokenIds = new Set(tokens.map(t => t.id));
    return combat.removeCombatants(combat.combatants.filter(c => tokenIds.has(c.tokenId)));
  }

  /** @inheritDoc */
  static getTrackedAttributeChoices(attributes) {
    const models = Object.values(CONFIG.Actor.dataModels);
    const barGroup = _loc("TOKEN.BarAttributes");
    const choices = super.getTrackedAttributeChoices(attributes);
    for (const choice of choices.filter(c => c.group === barGroup)) {
      choice.label = models.map(m => m.schema.getField(choice.value)?.label).find(Boolean) ?? choice.value;
    }
    return choices;
  }

  /**
   * The color that represents this token's disposition.
   * @version 371
   * @returns {Color}
   */
  get color() {
    const colors = CONFIG.Canvas.dispositionColors;
    const key = Object.keys(CONST.TOKEN_DISPOSITIONS).find(k => CONST.TOKEN_DISPOSITIONS[k] === this.disposition);
    if (key === "FRIENDLY" && this.actor?.type === "pc" && this.actor?.hasPlayerOwner) { return colors.PARTY; }
    return colors[key] ?? colors.INACTIVE;
  }

  /**
   * Whether this is in difficult terrain.
   * @returns {boolean}
   * @category Terrain
   */
  get difficultTerrain() {
    return this.getQualifiedBehaviors("difficultTerrain").length > 0;
  }

  /**
   * The image that should be used to represent this token.
   * @returns {string}
   */
  get img() {
    // Non-ring textures are preferred over ring ones because of sizing issues.
    // No special handling is needed if this doesn't have a dynamic ring.
    if (!this.ring.enabled) { return this.texture.src; }
    // If texture is being modified, assume it is intentional and use that.
    if (this.texture.src && this._source.texture.src !== this.texture.src) { return this.texture.src; }
    // If ring texture is being modified, assume it is intentional and use that.
    if (
      this.ring.enabled && this.ring.subject.texture && this._source.ring.subject.texture !== this.ring.subject.texture
    ) { return this.ring.subject.texture; }
    // If this has an actor, additional validation is needed.
    const actor = this.actor;
    if (actor) {
      // If this is using the original texture given by the actor, use the actor's art.
      if (actor.constructor.getDefaultImageForType(actor.type) === this.texture.src) { return actor.img; }
      // If this is using the default token art, use the actor's art.
      if (this.texture.src === CONST.DEFAULT_TOKEN) { return actor.img; }
      // If there is no token art, use the actor's art.
      if (!this.texture.src) { return actor.img; }
    }
    // If token texture has been intentionally set, assume it's safe to use.
    if (this.texture.src !== CONST.DEFAULT_TOKEN) { return this.texture.src; }
    // Only use the ring texture if it really is the best one.
    if (this.ring.subject.texture) { return this.ring.subject.texture; }
    // Fall back to default.
    return CONST.DEFAULT_TOKEN;
  }

  /**
   * The token that summoned this one.
   * @returns {TeriockTokenDocument|null}
   */
  get summoner() {
    const tokens = this.parent?.tokens;
    const token = tokens?.get(this.getFlag("teriock", "summonerTokenId"));
    if (token && token !== this) { return token; }
    const actorId = this.getFlag("teriock", "summonerActorId");
    if (typeof actorId !== "string") { return null; }
    return tokens?.find(t => t !== this && t.actorLink && t.actorId === actorId) ?? null;
  }

  /**
   * Other tokens that were summoned by this one.
   * @returns {TeriockTokenDocument[]}
   */
  get summons() {
    return this.parent?.tokens.filter(t => t.summoner === this) ?? [];
  }

  /**
   * The types of terrain this is in.
   * @returns {Set<Slug>}
   * @category Terrain
   */
  get terrains() {
    let terrains = game.settings.get("teriock", "terrains");
    const layers = [
      [this.parent],
      [this.parent?.levels.get(this.level)],
      ...Array.from(this.regions ?? [], r => r.getQualifiedBehaviors("setTerrain", this).map(b => b.system)),
    ];
    for (const layer of layers) {
      let subtracted = new Set();
      for (const { terrainMode, terrains: changed } of layer.filter(Boolean)) {
        switch (terrainMode) {
          case "add":
            terrains = terrains.union(changed);
            break;
          case "subtract":
            subtracted = subtracted.union(changed);
            break;
          case "override":
            terrains = new Set(changed);
            subtracted = new Set();
            break;
          default:
            break;
        }
      }
      terrains = terrains.difference(subtracted);
    }
    return terrains;
  }

  /** @inheritDoc */
  _inferMovementAction() {
    const terrains = this.terrains;
    for (const [terrain, action] of Object.entries(TERIOCK.CONFIG.terrain.movementActions)) {
      if (terrains.has(terrain)) { return action; }
    }
    if (this.actor?.statuses.has("prone")) { return "crawl"; }
    return super._inferMovementAction();
  }

  /**
   * @inheritDoc
   * @category Terrain
   */
  _onCreate(data, options, userId) {
    super._onCreate(data, options, userId);
    this.actor?.system.checkSurroundings?.();
  }

  /**
   * @inheritDoc
   * @category Terrain
   */
  _onDelete(options, userId) {
    super._onDelete(options, userId);
    if (this.actorLink) { this.actor?.system.checkSurroundings?.(); }
  }

  /**
   * @inheritDoc
   * @category Terrain
   */
  _onDeltaMaterialized() {
    super._onDeltaMaterialized();
    this.actor?.system.checkSurroundings?.();
  }

  /** @inheritDoc */
  async _onOverrideSize(changes) {
    if (!this.id || this.actor?.defaultUser !== game.user) { return; }
    await this.resize(changes, { animation: { duration: 500 }, pan: false });
  }

  /** @inheritDoc */
  _onRelatedUpdate(update, operation) {
    if (!this._source.movementAction) { this.movementAction = this._inferMovementAction(); }
    super._onRelatedUpdate(update, operation);
  }

  /** @inheritDoc */
  _onUpdate(changed, options, userId) {
    super._onUpdate(changed, options, userId);
    if (this.inCombat && "disposition" in changed) { game.combat.debounceSetup(); }
    if (["actorId", "actorLink", "level"].some(k => k in changed)) {
      for (const actor of new Set([game.actors.get(options.previousActorId), this.actor, this.baseActor])) {
        actor?.system.checkSurroundings?.();
      }
    }
  }

  /** @inheritDoc */
  _onUpdateMovement(movement, operation, user) {
    super._onUpdateMovement(movement, operation, user);
    if (!movement.chain.length && this.checkEditor(user) && this.actor) { this.actor.fireTrigger("movement"); }
  }

  /**
   * @inheritDoc
   * @category Perception
   */
  _prepareDetectionModes() {
    super._prepareDetectionModes();
    if (this.actor && this.detectionModes.basicSight) { this.detectionModes.basicSight.enabled = false; }
  }

  /**
   * Tokens summoned by this one or by its summons. Chains only continue through summons that pass the filter.
   * @param {(token: TeriockTokenDocument) => boolean} [filter]
   * @returns {TeriockTokenDocument[]}
   */
  getAllSummons(filter = () => true) {
    const allTokens = new Set();
    let remainingTokens = [this];
    while (remainingTokens.length) {
      remainingTokens = remainingTokens.flatMap(t => t.summons).filter(s =>
        s !== this && !allTokens.has(s) && filter(s)
      );
      for (const summon of remainingTokens) { allTokens.add(summon); }
    }
    return [...allTokens];
  }

  /** @inheritDoc */
  getBarAttribute(barName, options) {
    const data = super.getBarAttribute(barName, options);
    if (data?.type === "bar") {
      const { min = 0, morganti = 0, temp = 0 } = foundry.utils.getProperty(this.actor.system, data.attribute);
      Object.assign(data, { min, morganti, temp });
    }
    return data;
  }

  /**
   * Behaviors that apply to this token.
   * @param {string} type
   * @returns {TeriockRegionBehavior[]}
   */
  getQualifiedBehaviors(type) {
    return Array.from(this.regions ?? [], r => r.getQualifiedBehaviors(type, this)).flat();
  }

  /**
   * Return a data object which defines data against dice rolls can be evaluated.
   * @returns {object}
   * @remarks An empty object signifies that this has no actor roll data to be considered and should imply that this
   * always qualifies.
   */
  getRollData() {
    // Both the lazy delta check and cache usage are to stop infinite loops.
    if (this.isLazyDelta) { return {}; }
    return this.actor?._cache.rollData ?? {};
  }

  /** @inheritDoc */
  prepareEmbeddedDocuments() {
    if (this.isLazyDelta) { return; }
    super.prepareEmbeddedDocuments();
    this.applyActiveEffects("setup");
    this.applyActiveEffects(TERIOCK.CONFIG.change.defaultPhase);
  }
}
