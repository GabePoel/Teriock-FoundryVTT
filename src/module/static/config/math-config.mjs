/* eslint-disable eqeqeq */
const comparisons = {
  eq: { inverse: "neq", label: "TERIOCK.COMPARISON.eq", fn: (a, b) => Number(a == b) },
  gt: { inverse: "lte", label: "TERIOCK.COMPARISON.gt", fn: (a, b) => Number(a > b) },
  gte: { inverse: "lt", label: "TERIOCK.COMPARISON.gte", fn: (a, b) => Number(a >= b) },
  lt: { inverse: "gte", label: "TERIOCK.COMPARISON.lt", fn: (a, b) => Number(a < b) },
  lte: { inverse: "gt", label: "TERIOCK.COMPARISON.lte", fn: (a, b) => Number(a <= b) },
  neq: { inverse: "eq", label: "TERIOCK.COMPARISON.neq", fn: (a, b) => Number(a != b) },
};

/**
 * Dice modifiers that boosting and deboosting is somewhat compatible with.
 * @category Boosting
 */
const boostableModifiers = [
  "countEven",
  "countFailures",
  "countOdd",
  "countSuccess",
  "deductFailures",
  "marginSuccess",
  "maximum",
  "minimum",
  "reroll",
  "rerollRecursive",
  "subtractFailures",
];

export default { boostableModifiers, comparisons };
