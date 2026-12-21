import { preLocalizeObject } from "../../helpers/localization.mjs";
import { toId } from "../../utils/_module.mjs";
import * as STATUSES from "../statuses.mjs";

export default {
  applicationTargets: {
    actor: { effectType: "consequence", label: "DOCUMENT.Actors" },
    armament: { effectType: "imbuement", label: "TYPES.Item.armaments" },
    item: { effectType: "imbuement", label: "DOCUMENT.Items" },
  },
  common: {
    conditionImmunity: {
      name: "TERIOCK.ACTOR.ConditionImmunity",
      system: {
        affinities: Object.fromEntries(
          Object.keys(STATUSES.conditions).map(
            slug => [toId(slug), { _id: toId(slug), category: "condition", slug, type: "immunity" }]
          ),
        ),
      },
      type: "consequence",
    },
  },
  cover: ["half-cover", "three-quarters-cover", "full-cover"],
};

preLocalizeObject("CONFIG.effect.applicationTargets", { key: "label", sort: true });
preLocalizeObject("CONFIG.effect.common", { key: "name" });
