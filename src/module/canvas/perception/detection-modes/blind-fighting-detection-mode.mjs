import BaseDetectionMode from "./base-detection-mode.mjs";

const { OutlineOverlayFilter } = foundry.canvas.rendering.filters;
const { Color } = foundry.utils;

/**
 * Relevant wiki pages:
 * - [Blind Fighting](https://wiki.teriock.com/index.php/Ability:Blind_Fighting)
 */
export default class BlindFightingDetectionMode extends BaseDetectionMode {
  /** @inheritDoc */
  static getDetectionFilter() {
    return (this._detectionFilter ??= OutlineOverlayFilter.create({
      knockout: true,
      outlineColor: [...Color.from(TERIOCK.DISPLAY.colors.perception.blind).rgb, 1],
      wave: true,
    }));
  }
}
