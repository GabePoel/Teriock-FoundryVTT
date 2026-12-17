import { Collection } from "@common/utils/_module.mjs";

import { StatDie } from "../../../../../../pseudo-documents/_module.mjs";

declare global {
  namespace Teriock.Models {
    export interface ActorStatsPartData {
      /** <schema> Hit points (damage) */
      hp: CoreStat;
      /** <schema> Lifespan percent (wither) */
      lp: Teriock.Fields.BarField;
      /** <schema> Mana points (drain) */
      mp: CoreStat;
    }

    export type CoreStat = Teriock.Fields.BarField & {
      /** <base> Base */
      base: number;
      /** <base> Statuses this stat can cause */
      causes: { criticallyWounded: boolean, dead: boolean, down: boolean, unconscious: boolean };
      /** <special> Stat dice of this type */
      dice: Collection<ID<StatDie>, StatDie>;
      /** <schema> Morganti */
      morganti: number;
      /** <base> Number of stat pools that this can have from ranks */
      poolLimit: number;
      /** <schema> Temp */
      temp: number;
    };
  }
}

export {};
