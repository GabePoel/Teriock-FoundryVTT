import { preLocalizeObject } from "../../helpers/localization.mjs";

/**
 * @import { CalendarData } from "@client/data/_module.mjs";
 */

// TODO: Rename units to match Foundry's active effect duration units

/** Used before {@link game.time} exists. */
const fallbackCalendar = new CONFIG.time.earthCalendarClass(foundry.utils.deepClone(CONFIG.time.earthCalendarConfig));

/**
 * @param {boolean} [earth] - Use the earth calendar instead of the world calendar.
 * @returns {CalendarData}
 */
const calendar = (earth = false) => (earth ? game.time?.earthCalendar : game.time?.calendar) ?? fallbackCalendar;

/** @enum {Teriock.Config.TimeUnitEntry} */
// no sort
const timeConfig = {
  second: {
    conversion: 1,
    label: "TIME.Second.one",
    plural: "TIME.Second.other",
    symbol: "TIME.Second.abbr",
    convert() {
      return 1;
    },
  },
  minute: {
    label: "TIME.Minute.one",
    plural: "TIME.Minute.other",
    symbol: "TERIOCK.TIME.Minute.abbr",
    get conversion() {
      return this.convert();
    },
    convert(earth = false) {
      return calendar(earth).days.secondsPerMinute;
    },
  },
  hour: {
    label: "TIME.Hour.one",
    plural: "TIME.Hour.other",
    symbol: "TERIOCK.TIME.Hour.abbr",
    get conversion() {
      return this.convert();
    },
    convert(earth = false) {
      return timeConfig.minute.convert(earth) * calendar(earth).days.minutesPerHour;
    },
  },
  day: {
    label: "TIME.Day.one",
    plural: "TIME.Day.other",
    symbol: "TERIOCK.TIME.Day.abbr",
    get conversion() {
      return this.convert();
    },
    convert(earth = false) {
      return timeConfig.hour.convert(earth) * calendar(earth).days.hoursPerDay;
    },
  },
  week: {
    label: "TERIOCK.TIME.Week.one",
    plural: "TERIOCK.TIME.Week.other",
    symbol: "TERIOCK.TIME.Week.abbr",
    get conversion() {
      return this.convert();
    },
    convert(earth = false) {
      return timeConfig.day.convert(earth) * (calendar(earth).days.values.length || 7);
    },
  },
  year: {
    label: "TIME.Year.one",
    plural: "TIME.Year.other",
    symbol: "TERIOCK.TIME.Year.abbr",
    get conversion() {
      return this.convert();
    },
    convert(earth = false) {
      const { days: { daysPerLeapYear, daysPerYear }, years } = calendar(earth);
      const interval = years.leapYear?.leapInterval;
      return timeConfig.day.convert(earth)
        * (interval ? daysPerYear + (daysPerLeapYear - daysPerYear) / interval : daysPerYear);
    },
  },
};

export default timeConfig;

preLocalizeObject("CONFIG.time", { keys: ["label", "plural", "symbol"] });
