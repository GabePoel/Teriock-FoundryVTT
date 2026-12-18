declare module "./party-system.mjs" {
  export default interface PartySystem {
    /** <schema> IDs of the actors in this party */
    members: Set<ID<TeriockActor>>;
    /** <schema> Minimum permissions a user needs over a member to see each kind of its information */
    permissions: { fluencies: number, members: number, tradecrafts: number };
  }
}

export {};
