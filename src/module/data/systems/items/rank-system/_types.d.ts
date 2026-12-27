declare module "./rank-system.mjs" {
  export default interface RankSystem {
    /** <schema> The slug for this rank's archetype */
    archetype: Slug | null;
    /** <schema> The slug for this rank's class */
    class: Slug | null;
    /** <schema> Flaws */
    flaws: string;
    /** <schema> Whether this rank is innate instead of learned */
    innate: boolean;
    /** <schema> What number rank this is, with respect to its class */
    number: number;
    /** <schema> The slug for this rank's specialization */
    specialization: Slug | null;
  }
}

export {};
