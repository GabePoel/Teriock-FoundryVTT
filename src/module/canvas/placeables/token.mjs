import { getBarSegments, mixClasses } from "../../utils/_module.mjs";
import { MetaphysicsDetectionMode } from "../perception/detection-modes/_module.mjs";
import EtherealLightPlaceableMixin from "./ethereal-light-placeable-mixin.mjs";

const { Token } = foundry.canvas.placeables;
const { TokenTurnMarker } = foundry.canvas.placeables.tokens;

/**
 * Statuses that cause detection changes. The local ones leave "blind" out since that's handled by Foundry already.
 * @type {{global: Set<Teriock.Keys.Condition>, local: Set<Teriock.Keys.Condition>}}
 * @category Perception
 */
const DETECTION_STATUSES = { global: new Set(["ethereal", "hidden"]), local: new Set(["anosmatic", "deaf"]) };

/** @category Groups */
const MINION_TURN_MARKER_FILTER = new PIXI.ColorMatrixFilter();
MINION_TURN_MARKER_FILTER.saturate(-1, false);

/**
 * @extends {Token}
 * @mixes EtherealLightPlaceable
 * @inheritDoc
 * @property {Scene} scene
 * @property {TeriockActor|null} actor
 * @property {TeriockTokenDocument} document
 */
export default class TeriockToken extends mixClasses(Token, EtherealLightPlaceableMixin) {
  /**
   * Render each of the {@link revealFilters} so they don't conflict with each other or the detection filter.
   * @type {PIXI.Container}
   * @category Perception
   */
  revealFilterMesh;

  /**
   * Filters from detection modes that reveal information about this token.
   * @type {PIXI.Filter[]}
   * @category Perception
   */
  revealFilters = [];

  /**
   * @inheritDoc
   * @category Ethereal
   */
  get isEthereal() {
    return this.document?.hasStatusEffect("ethereal");
  }

  /** @inheritDoc */
  async _draw(options) {
    await super._draw(options);
    if (!this.revealFilterMesh) {
      this.revealFilterMesh = this.addChildAt(new PIXI.Container(), this.getChildIndex(this.detectionFilterMesh) + 1);
      this.revealFilterMesh.updateTransform = () => {};
      this.revealFilterMesh.render = renderer => {
        const detectionFilter = this.detectionFilter;
        for (const filter of this.revealFilters) {
          this.detectionFilter = filter;
          this._renderDetectionFilter(renderer);
        }
        this.detectionFilter = detectionFilter;
      };
    }
  }

  /**
   * @inheritDoc
   * @version 371
   */
  _drawBar(index, bar, data) {
    // Special handling only for stat bars to give temp/neg/morganti support
    if (!TERIOCK.CONFIG.stat[data.attribute]?.bar) { return super._drawBar(index, bar, data); }
    const segments = getBarSegments(data);

    // Determine sizing
    const { height, width } = this.document.getSize();
    const s = canvas.dimensions.uiScale;
    const bw = width;
    const bh = 8 * (this.document.height >= 2 ? 1.5 : 1) * s;

    // Determine the colors to use
    const colors = this._getBarColors(index, data);
    const fills = { deficit: "#000000", left: colors.full, lost: colors.empty, morganti: "#000000", temp: colors.dark };
    const stripes = { deficit: colors.empty, temp: colors.full };

    // Draw the bar
    bar.clear();
    const h = bh - s;
    const y = s / 2;
    let x = s / 2;
    for (const [i, { key, width: percent }] of segments.entries()) {
      const w = (bw - s) * (percent / 100);
      bar.beginFill(fills[key]).drawRect(x, y, w, h);
      // Backgrounds of temporary stats points and negative half max are styled to match the CSS from sheet bars
      if (key in stripes) {
        const rect = new PIXI.Rectangle(x, y, w, h);
        bar.beginFill(stripes[key]);
        for (let sx = x - h; sx < x + w; sx += 6 * s) {
          const stripe = new PIXI.Polygon(sx, y + h, sx + 2 * s, y + h, sx + 2 * s + h, y, sx + h, y);
          bar.drawShape(rect.intersectPolygon(stripe, { weilerAtherton: false }));
        }
      }
      const divider = stripes[segments[i - 1]?.key] ?? stripes[key];
      if (i && divider) { bar.beginFill(divider).drawRect(x, y, s, h); }
      x += w;
    }
    bar.endFill().lineStyle(s, 0x000000, 1.0).drawRoundedRect(0, 0, bw, bh, 3 * s);

    // Set position
    const posY = index === 0 ? height - bh : 0;
    bar.position.set(0, posY);
  }

  /** @inheritDoc */
  async _drawEffects() {
    await super._drawEffects();
    const promises = [];
    if (
      this.document.hasStatusEffect("encumbered")
      && this.document?.actor?.system.encumbranceLevel > TERIOCK.CONST.ENCUMBRANCE_LEVELS.NONE
    ) {
      promises.push(this._drawEffect(TERIOCK.STATUSES.conditions.encumbered.img));
    }
    let overlayImg;
    if (this.document.hasStatusEffect("down") || this.document.hasStatusEffect("unconscious")) {
      overlayImg = "icons/svg/unconscious.svg";
    }
    if (this.document.hasStatusEffect("critically-wounded")) { overlayImg = "icons/svg/blood.svg"; }
    if (this.document.hasStatusEffect("dead")) { overlayImg = "icons/svg/skull.svg"; }
    if (overlayImg) {
      this.effects.overlay?.destroy();
      promises.push(this._drawOverlay(overlayImg));
    }
    if (promises.length > 0) {
      await Promise.allSettled(promises);
      this.effects.sortChildren();
      this.effects.renderable = true;
      this.renderFlags.set({ refreshEffects: true });
    }
  }

  /** @inheritDoc */
  _getAnimationData() {
    const data = super._getAnimationData();
    for (const key of ["bar1", "bar2"]) {
      const { min = 0, morganti = 0, temp = 0 } = this.document[key];
      Object.assign(data[key], { min, morganti, temp });
    }
    return data;
  }

  /** @inheritDoc */
  _getBarColors(index, data) {
    const colors = TERIOCK.DISPLAY.colors[data.attribute];
    if (colors?.base && colors?.darkest) {
      return {
        dark: Color.fromString(colors.dark),
        empty: Color.fromString(colors.darkest),
        full: Color.fromString(colors.base),
      };
    }
    return super._getBarColors(index, data);
  }

  /**
   * @inheritDoc
   * @category Perception
   */
  _onApplyStatusEffect(statusId, active) {
    if (DETECTION_STATUSES.local.has(statusId)) { this.initializeVisionSource(); }
    if (DETECTION_STATUSES.global.has(statusId)) {
      canvas.perception.update({
        refreshLighting: statusId === CONFIG.specialStatusEffects.ETHEREAL,
        refreshVision: true,
      });
    }
    super._onApplyStatusEffect(statusId, active);
  }

  /**
   * @inheritDoc
   * @version 371
   * @category Groups
   */
  _refreshTurnMarker() {
    // Should a Turn Marker be active?
    const { turnMarker } = this.document;
    const markersEnabled = CONFIG.Combat.settings.turnMarker.enabled
      && (turnMarker.mode !== CONST.TOKEN_TURN_MARKER_MODES.DISABLED);
    // Every Combatant that shares a turn gets a marker.
    const member = game.combat?.combatant?.turnMembers.find(c => c.tokenId === this.id);
    const markersActive = markersEnabled && Boolean(member);
    // Activate a Turn Marker
    if (markersActive) {
      this.turnMarker ||= this.addChildAt(new TokenTurnMarker(this), 0);
      canvas.tokens.turnMarkers.add(this);
      this.turnMarker.draw();
      this.turnMarker.filters = member.isMinion ? [MINION_TURN_MARKER_FILTER] : null;
    } // Remove a Turn Marker
    else if (this.turnMarker) {
      canvas.tokens.turnMarkers.delete(this);
      this.turnMarker.destroy();
      this.turnMarker = null;
    }
  }

  /**
   * @inheritDoc
   * @category Perception
   */
  _refreshVisibility() {
    super._refreshVisibility();
    const filters = new Set();
    if (this.visible && canvas.visibility.tokenVision) {
      let config;
      for (const visionSource of canvas.effects.visionSources) {
        if (!visionSource.active || visionSource.object === this) { continue; }
        for (const [id, mode] of Object.entries(visionSource.object.document.detectionModes)) {
          const dm = CONFIG.Canvas.detectionModes[id];
          if (!(dm instanceof MetaphysicsDetectionMode)) { continue; }
          config ??= canvas.visibility._createVisibilityTestConfig(this.document.getVisibilityTestPoints(), {
            object: this,
            tolerance: 0,
          });
          if (dm.testReveal(visionSource, mode, config)) { filters.add(dm.revealFilter); }
        }
      }
    }
    this.revealFilters = Array.from(filters);
  }

  /** @inheritDoc */
  drawBars() {
    super.drawBars();
    // Fix bug where morganti equally max makes bars vanish because core hides if max is zero.
    ["bar1", "bar2"].forEach((key, index) => {
      if (this.document[key].max || !this.document[key].morganti) { return; }
      this._drawBar(index, this.bars[key], this.document[key]);
      this.bars[key].visible = true;
    });
  }

  /** @inheritDoc */
  getDispositionColor() {
    return this.document.color;
  }
}
