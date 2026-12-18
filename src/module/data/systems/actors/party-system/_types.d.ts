declare module "./party-system.mjs" {
  export default interface PartySystem {
    /** <schema> Minimum permission a user needs over a member to see it */
    memberPermission: number;
    /** <schema> IDs of the actors in this party */
    members: Set<ID<TeriockActor>>;
  }
}

export {};
