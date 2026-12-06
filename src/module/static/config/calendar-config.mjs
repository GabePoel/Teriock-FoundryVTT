/**
 * @import { CalendarConfig } from "@client/data/_types.mjs";
 */

const gregorian = foundry.data.SIMPLIFIED_GREGORIAN_CALENDAR_CONFIG;

/** @type {CalendarConfig} */
const calendarConfig = {
  ...foundry.utils.deepClone(gregorian),
  description: "The shared calendar used by Teriock, Roekron and other regions of Cramcorn.",
  months: {
    values: gregorian.months.values.map((month) => ({
      ...month,
      abbreviation: `TERIOCK.TIME.Months.${month.ordinal}.abbreviation`,
      name: `TERIOCK.TIME.Months.${month.ordinal}.name`,
    })),
  },
  name: "Cramcorn",
};

export default calendarConfig;
