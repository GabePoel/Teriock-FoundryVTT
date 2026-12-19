import { preLocalizeObject } from "../../helpers/localization.mjs";
import { colors, icons } from "../display/_module.mjs";

/** @enum {Teriock.Config.KindEntry} */
// no sort
const kindConfig = {
  wondrous: { color: colors.palette.purple, icon: icons.manifest.kind.wondrous, label: "TERIOCK.TERMS.Kind.wondrous" },
  bespoke: { color: colors.palette.orange, icon: icons.manifest.kind.bespoke, label: "TERIOCK.TERMS.Kind.bespoke" },
  positive: { color: colors.palette.green, icon: icons.manifest.kind.positive, label: "TERIOCK.TERMS.Kind.positive" },
  partial: { color: colors.palette.blue, icon: icons.manifest.kind.partial, label: "TERIOCK.TERMS.Kind.partial" },
  mixed: { color: colors.palette.yellow, icon: icons.manifest.kind.mixed, label: "TERIOCK.TERMS.Kind.mixed" },
  neutral: { color: colors.palette.brown, icon: icons.manifest.kind.neutral, label: "TERIOCK.TERMS.Kind.neutral" },
  mundane: { color: colors.palette.grey, icon: icons.manifest.kind.mundane, label: "TERIOCK.TERMS.Kind.mundane" },
  negative: { color: colors.palette.red, icon: icons.manifest.kind.negative, label: "TERIOCK.TERMS.Kind.negative" },
};

export default kindConfig;

preLocalizeObject("CONFIG.kind", { keys: ["label"] });
