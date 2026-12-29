import { isWithinDistance, isWithinEqualDistance, isOverEqualDistance, isOverDistance, isSameDistance } from "./index.js";
export function matchesFilterValueEntry(value, operator, expected) {
  if (
    ["$distance", "distance", "$withinDistance", "withinDistance"].includes(
      operator,
    )
  ) {
    return isWithinDistance(value, expected);
  }
  if (["$withinEqualDistance", "withinEqualDistance"].includes(operator)) {
    return isWithinEqualDistance(value, expected);
  }
  if (["$overEqualDistance", "overEqualDistance"].includes(operator)) {
    return isOverEqualDistance(value, expected);
  }
  if (["$overDistance", "overDistance"].includes(operator)) {
    return isOverDistance(value, expected);
  }
  if (["$sameDistance", "sameDistance"].includes(operator)) {
    return isSameDistance(value, expected);
  }
  return undefined;
}
