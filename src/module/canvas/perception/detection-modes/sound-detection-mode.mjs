import BaseDetectionMode from "./base-detection-mode.mjs";

const { OutlineOverlayFilter } = foundry.canvas.rendering.filters;
const { Color } = foundry.utils;

/**
 * Relevant wiki pages:
 * - [Advanced Hearing](https://wiki.teriock.com/index.php/Ability:Advanced_Hearing)
 */
export default class SoundDetectionMode extends BaseDetectionMode {
  /** @inheritDoc */
  static getDetectionFilter() {
    return (this._detectionFilter ??= OutlineOverlayFilter.create({
      knockout: true,
      outlineColor: [...Color.from(TERIOCK.DISPLAY.colors.perception.hearing).rgb, 1],
      wave: true,
    }));
  }
}
