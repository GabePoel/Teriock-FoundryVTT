declare global {
  namespace Teriock.Models {
    export interface ActorInformationPartData {
      /** <schema> Description of the actor */
      description: string;
      /** <schema> Social status */
      socialStatus: Teriock.Keys.SocialStatus | null;
    }
  }
}

export {};
