import { omit } from "../../../utils/_module.mjs";
import ApplicableEffectSheet from "./applicable-effect-sheet.mjs";

/**
 * @import { HandlebarsTemplatePart } from "@client/applications/api/handlebars-application.mjs";
 */

export default class HackSheet extends ApplicableEffectSheet {
  /** @type {Record<string, HandlebarsTemplatePart>} */
  static PARTS = { ...super.PARTS, overview: omit(super.PARTS.overview, ["teriock"]) };
}
