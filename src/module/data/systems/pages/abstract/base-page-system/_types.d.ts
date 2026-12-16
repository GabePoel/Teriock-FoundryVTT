declare module "./base-page-system.mjs" {
  export default interface BasePageSystem {
    img: Teriock.System.ImageString;
    showImg: boolean;
    subtype?: string;

    readonly parent: TeriockJournalEntryPage;
  }
}

export {};
