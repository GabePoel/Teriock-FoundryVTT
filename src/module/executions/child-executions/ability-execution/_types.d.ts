declare module "./ability-execution.mjs" {
  export default interface AbilityExecution {
    autoPayCosts: boolean;
    bv: number;
    consumeEquipment: boolean;
    executionTime: Teriock.Keys.ExecutionTime;
    noHeighten: boolean;
    preventAttack: boolean;
    preventBlockCone: boolean;
    preventFeat: boolean;
    preventThreshold: boolean;

    costs: Record<Teriock.Keys.PrimaryCost, number>;
    costSources: Partial<Record<Teriock.Keys.PrimaryCost, (TeriockActiveEffect | TeriockItem)[]>>;
  }
}

export {};
