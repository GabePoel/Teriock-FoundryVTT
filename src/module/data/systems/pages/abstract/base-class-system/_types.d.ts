declare module "./base-class-system.mjs" {
  export default interface BaseClassSystem {
    /** <schema> The slug for the archetype this belongs to */
    archetype: Slug | null;
  }
}

export {};
