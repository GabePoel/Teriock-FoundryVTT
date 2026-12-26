declare module "./base-advancement.mjs" {
  export default interface BaseAdvancement {
    description: string;
    max: number | null;
    min: number;
    name: string;
  }
}

export {};
