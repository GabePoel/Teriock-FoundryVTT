declare module "./specialization-system.mjs" {
  export default interface SpecializationSystem {
    /** <schema> The slug for this specialization's archetype */
    archetype: Slug | null;
    /** <schema> The slug for the class this is a specialization of */
    class: Slug | null;
  }
}

export {};
