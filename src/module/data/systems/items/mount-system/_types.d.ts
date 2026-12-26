declare module "./mount-system.mjs" {
  export default interface MountSystem {
    /** <schema> Creature type this is a mount of */
    creatureType: Slug;
    /** <schema> If mount is mounted */
    mounted: boolean;
  }
}

export {};
