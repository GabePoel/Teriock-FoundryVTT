import { default as thumbnails } from "../../assets/thumbnails/manifest.json" with { type: "json" };
import { default as index } from "../../json/wiki-index.json" with { type: "json" };
import { toCamelCase } from "./string.mjs";

/**
 * Build a simple config from the wiki index.
 * @template {keyof typeof index} K
 * @param {K} indexKey
 * @param {string} localizationPrefix
 * @returns {Record<keyof typeof index[K], Teriock.Config.SimpleEntry>}
 */
export function wikiIndexToConfig(indexKey, localizationPrefix) {
  return /** @type {Record<keyof typeof index[K], Teriock.Config.SimpleEntry>} */ (Object.fromEntries(
    Object.keys(index[indexKey]).map(k => {
      const entry = { label: `${localizationPrefix}.${toCamelCase(k)}` };
      const img = thumbnails[indexKey]?.[toCamelCase(k)];
      if (img) { entry.img = img; }
      return [k, entry];
    }),
  ));
}

/**
 * Get the trigger config group that a trigger belongs to.
 * @param {Teriock.System.Trigger} trigger
 * @returns {Teriock.Fields.DynamicChoiceGroup|undefined}
 * @category Triggers
 */
export function getTriggerGroup(trigger) {
  return Object.values(TERIOCK.CONFIG.trigger).find(g => g.choices?.[trigger]);
}

/**
 * Migrate a renamed command.
 * @param {string} key
 * @returns {Teriock.Keys.Command}
 */
export function migrateCommand(key) {
  return { healing: "gainHp", revitalizing: "gainMp" }[key] ?? key;
}

/**
 * This spits out entries for the next dawn and dusk after the specified world time in the order they would occur. The
 * time on each entry is the world time it occurs at.
 * @param {number} time
 * @returns {{ time: number, trigger: Teriock.System.TimeTrigger }[]}
 * @category Triggers
 */
export function nextDawnDusk(time) {
  const day = TERIOCK.CONFIG.time.day.convert();
  return Object.entries(TERIOCK.CONFIG.trigger.time.dayFractions).map(([trigger, fraction]) => {
    const offset = fraction * day;
    return { time: (Math.floor((time - offset) / day) + 1) * day + offset, trigger };
  }).sort((a, b) => a.time - b.time);
}
