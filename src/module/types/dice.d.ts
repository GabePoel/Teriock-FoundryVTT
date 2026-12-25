import { RollOptions } from "@client/dice/_types.mjs";

import * as CONST from "../static/constants.mjs";

declare global {
  namespace Teriock.Dice {
    export type DiePartStyle = { classes?: string[], icon?: string, tooltip?: string };

    export type DieStyles = { dice: DiePartStyle, total: DiePartStyle };

    export type BaseRollOptions = RollOptions & { autoFlavor: string, flavor: string, styles: DieStyles };

    export type CommandsRollOptions = BaseRollOptions & { commandOptions: object, commands: Teriock.Keys.Command[] };

    export type ThresholdTarget = number | "max" | "min";

    export type ThresholdLevel = typeof CONST.THRESHOLD_LEVELS[keyof typeof CONST.THRESHOLD_LEVELS];

    export type ThresholdType = "die" | "roll";

    export type ThresholdData = {
      comparison: Teriock.Keys.Comparison;
      inverse: boolean;
      label: string;
      level: ThresholdLevel;
      target: ThresholdTarget;
      type: ThresholdType;
    };

    export type ThresholdRollOptions = BaseRollOptions & { thresholds?: ThresholdData[] };

    export type RollContextMenuConfig = { message?: TeriockChatMessage, messageData?: object, target?: HTMLElement };
  }
}
