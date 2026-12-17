/**
 * A simple object with its keys sorted. Has minimal array support.
 * @param {object} obj
 * @returns {object}
 */
export function sortObject(obj) {
  if (typeof obj !== "object") { return obj; }
  if (Array.isArray(obj)) {
    if (obj.length) {
      if (typeof obj[0] === "string") {
        obj.sort((a, b) => a.localeCompare(b));
      } else if (typeof obj[0] === "object") {
        for (let i = 0; i < obj.length; i++) {
          obj[i] = sortObject(obj[i]);
        }
      }
    }
    return obj;
  }
  return Object.keys(obj).sort().reduce((acc, key) => {
    acc[key] = sortObject(obj[key]);
    return acc;
  }, {});
}

/**
 * Check if an object is just a regular old plain normal object.
 * @param {object} value
 * @returns
 */
function isPlainObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

/**
 * Recursively merge any number of plain objects.
 * @template {object} T
 * @param {T} target
 * @param {...T} sources
 * @returns {T}
 */
export function mergeObjects(target, ...sources) {
  const result = isPlainObject(target) ? { ...target } : {};
  for (const source of sources) {
    if (!isPlainObject(source)) { continue; }
    for (const key of Object.keys(source)) {
      const sourceVal = source[key];
      const targetVal = result[key];

      if (Array.isArray(sourceVal)) {
        const baseArray = Array.isArray(targetVal) ? targetVal : [];
        result[key] = Array.from(new Set([...baseArray, ...sourceVal]));
      } else if (isPlainObject(sourceVal)) {
        result[key] = mergeObjects(isPlainObject(targetVal) ? targetVal : {}, sourceVal);
      } else {
        result[key] = sourceVal;
      }
    }
  }

  return result;
}
