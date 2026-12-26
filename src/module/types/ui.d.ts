import { icons } from "../static/display/_module.mjs";

declare global {
  namespace Teriock.UI {
    /** Notification-style tips that appear on document sheets and tooltips. */
    export type Tip = {
      level?: "error" | "info" | "success" | "warning";
      tab?: string;
      text?: string;
    };

    /** Icon style */
    export type IconStyle = keyof typeof icons.styles;
  }
}
