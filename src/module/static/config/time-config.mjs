import { preLocalizeObject } from "../../helpers/localization.mjs";

/**
 * @import { CalendarData } from "@client/data/_module.mjs";
 */

// TODO: Custom calendar data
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
    label: "TERIOCK.TIME.second.label",
    plural: "TERIOCK.TIME.second.plural",
    symbol: "TERIOCK.TIME.second.symbol",
    convert() {
      return 1;
    },
  },
  minute: {
    label: "TERIOCK.TIME.minute.label",
    plural: "TERIOCK.TIME.minute.plural",
    symbol: "TERIOCK.TIME.minute.symbol",
    get conversion() {
      return this.convert();
    },
    convert(earth = false) {
      return calendar(earth).days.secondsPerMinute;
    },
  },
  hour: {
    label: "TERIOCK.TIME.hour.label",
    plural: "TERIOCK.TIME.hour.plural",
    symbol: "TERIOCK.TIME.hour.symbol",
    get conversion() {
      return this.convert();
    },
    convert(earth = false) {
      return timeConfig.minute.convert(earth) * calendar(earth).days.minutesPerHour;
    },
  },
  day: {
    label: "TERIOCK.TIME.day.label",
    plural: "TERIOCK.TIME.day.plural",
    symbol: "TERIOCK.TIME.day.symbol",
    get conversion() {
      return this.convert();
    },
    convert(earth = false) {
      return timeConfig.hour.convert(earth) * calendar(earth).days.hoursPerDay;
    },
  },
  week: {
    label: "TERIOCK.TIME.week.label",
    plural: "TERIOCK.TIME.week.plural",
    symbol: "TERIOCK.TIME.week.symbol",
    get conversion() {
      return this.convert();
    },
    convert(earth = false) {
      return timeConfig.day.convert(earth) * (calendar(earth).days.values.length || 7);
    },
  },
  year: {
    label: "TERIOCK.TIME.year.label",
    plural: "TERIOCK.TIME.year.plural",
    symbol: "TERIOCK.TIME.year.symbol",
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
