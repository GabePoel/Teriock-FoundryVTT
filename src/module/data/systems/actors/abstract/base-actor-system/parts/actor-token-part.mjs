/**
 * @import { ActiveEffectData } from "@common/documents/_types.mjs";
 * @import AbstractActorSystem from "../abstract-actor-system.mjs";
 */

/**
 * Actor data model that handles automatically derived token changes.
 * @template {MixinBase<typeof AbstractActorSystem>} T
 * @param {T} Base
 */
export default function ActorTokenPart(Base) {
  /**
   * @mixin
   * @property {TeriockActor} parent
   */
  class ActorTokenPart extends Base {
    /** @type {EffectChangeData[]} */
    _tokenChanges;

    /** @inheritDoc */
    async _preCreate(data, options, user) {
      const yes = await super._preCreate(data, options, user);
      if (yes === false) { return false; }

      this.parent.updateSource(
        foundry.utils.mergeObject({
          prototypeToken: {
            bar1: { attribute: "hp" },
            bar2: { attribute: "mp" },
            displayBars: CONST.TOKEN_DISPLAY_MODES.OWNER_HOVER,
            displayName: CONST.TOKEN_DISPLAY_MODES.OWNER_HOVER,
            height: this.size.length,
            sight: { enabled: true, range: 0 },
            width: this.size.length,
          },
        }, data),
      );
    }

    /**
     * Prepare token color.
     */
    _prepareTokenColor() {
      if (
        (this.actor.statuses.has("down") || this.actor.statuses.has("dead"))
        && this.actor.system.settings.getSetting("autoColoration")
      ) {
        this._tokenChanges.push({
          key: "texture.tint",
          phase: TERIOCK.CONFIG.change.tokenPhase,
          priority: 5,
          type: "override",
          value: "#ff0000",
        });
      }
    }

    /**
     * Prepare token size.
     */
    _prepareTokenSize() {
      if (!this.actor.system.settings.getSetting("autoScale")) { return; }
      for (const key of ["width", "height"]) {
        this._tokenChanges.push({
          key,
          phase: TERIOCK.CONFIG.change.tokenPhase,
          priority: 5,
          type: "override",
          value: this.size.length,
        });
      }
    }

    /**
     * Prepare token vision changes.
     * @category Perception
     */
    _prepareTokenVision() {
      const angle = 360;
      const change = { phase: TERIOCK.CONFIG.change.tokenPhase, priority: 5, type: "override" };
      const detectionRanges = {};
      let maxRange = 0;
      let sightRange = 0;
      let visionMode = "basic";
      for (const [k, sense] of Object.entries(this.senses)) {
        const config = TERIOCK.CONFIG.actor.senses[k];
        const v = sense.value;
        if (config?.visionMode && v > maxRange) {
          maxRange = v;
          visionMode = config.visionMode;
        }
        if (config?.grantsSight) { sightRange = Math.max(sightRange, v); }
        for (const mode of config?.detectionModes ?? []) {
          detectionRanges[mode] = Math.max(detectionRanges[mode] ?? 0, v);
        }
      }
      if (this.actor.system.settings.getSetting("autoDetectionModes")) {
        for (const [mode, range] of Object.entries(detectionRanges)) {
          this._tokenChanges.push({ key: `detectionModes.${mode}.enabled`, ...change, value: range > 0 }, {
            key: `detectionModes.${mode}.range`,
            ...change,
            value: range,
          });
        }
      }
      if (this.actor.system.settings.getSetting("autoVisionRange")) {
        this._tokenChanges.push({ key: "sight.range", ...change, value: sightRange });
      }
      if (this.actor.statuses.has("ethereal")) {
        visionMode = "ethereal";
        if (this.actor.statuses.has("invisible")) { visionMode = "invisibleEthereal"; }
      }
      if (this.actor.statuses.has("down")) { visionMode = "down"; }
      if (this.actor.statuses.has("dead")) { visionMode = "dead"; }
      if (this.actor.system.settings.getSetting("autoVisionModes")) {
        this._tokenChanges.push({ key: "sight.visionMode", ...change, value: visionMode });
      }
      if (this.actor.system.settings.getSetting("autoVisionAngle")) {
        this._tokenChanges.push({ key: "sight.angle", ...change, value: angle });
      }
    }

    /** @inheritDoc */
    async _preUpdate(changes, options, user) {
      const yes = await super._preUpdate(changes, options, user);
      if (yes === false) { return false; }

      if (
        foundry.utils.hasProperty(changes, "system.size.value")
        && !foundry.utils.hasProperty(changes, "prototypeToken.width")
      ) {
        const tokenSize =
          this.parent.constructor.getSizeConfig(foundry.utils.getProperty(changes, "system.size.value")).length;
        foundry.utils.mergeObject(changes, { prototypeToken: { height: tokenSize, width: tokenSize } });
      }
    }

    /** @inheritDoc */
    prepareBaseData() {
      super.prepareBaseData();
      this._tokenChanges = [];
    }

    /** @inheritDoc */
    prepareVirtualEffects() {
      super.prepareVirtualEffects();
      this._prepareTokenColor();
      this._prepareTokenSize();
      this._prepareTokenVision();
      this.actor.tokenActiveEffectChanges.initial.push(...this._tokenChanges);
    }
  }

  return ActorTokenPart;
}
