declare global {
  namespace Teriock.Models {
    export interface ReferenceSystemData {
      /** <schema> Where the rules for this document are published. */
      reference: {
        /** <schema> The license the referenced content is published under. */
        license: string | null;
        /** <schema> A URL to the referenced content. Takes precedence over the wiki page. */
        url: string | null;
        /** <schema> The title of the referenced wiki page. */
        wiki: string | null;
      };
    }
  }
}

export {};
