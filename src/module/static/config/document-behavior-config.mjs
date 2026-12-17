import { icons } from "../display/_module.mjs";

/**
 * Default values and display data for inheritable document settings.
 * @category Behavior
 */
export default {
  categories: {
    ability: {
      icon: icons.manifest.document.ability,
      scope: "user",
      settings: { autoPayCosts: true, consumeAmmunition: true, consumeEquipment: false },
    },
    actor: {
      icon: icons.manifest.document.pc,
      scope: "world",
      settings: {
        autoColoration: true,
        autoDetectionModes: true,
        autoEncumbrance: true,
        autoLighting: true,
        autoMorph: true,
        autoScale: true,
        autoVisionAngle: true,
        autoVisionModes: true,
        autoVisionRange: true,
        autoWound: true,
      },
    },
    armament: {
      icon: icons.manifest.target.weapon,
      scope: "user",
      settings: { rollAttackOnUse: false, rollSecretly: false, rollTwoHanded: false },
    },
    consumable: { icon: icons.manifest.ui.quantity, scope: "user", settings: { consumeOnUse: true } },
    equipment: { icon: icons.manifest.document.equipment, scope: "user", settings: { consumeAmmunition: false } },
  },
  compositions: {
    ability: ["ability", "consumable"],
    actor: ["actor"],
    armament: ["armament"],
    consumable: ["consumable"],
    equipment: ["equipment", "armament", "consumable"],
  },
};
