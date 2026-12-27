import abilityContext from "./ability-context.mjs";
import archetypeContext from "./archetype-context.mjs";
import armamentContext from "./armament-context.mjs";
import attunementContext from "./attunement-context.mjs";
import backstoryContext from "./backstory-context.mjs";
import blessingContext from "./blessing-context.mjs";
import commonContext from "./common-context.mjs";
import conditionContext from "./condition-context.mjs";
import consequenceContext from "./consequence-context.mjs";
import coverContext from "./cover-context.mjs";
import curseContext from "./curse-context.mjs";
import familiarContext from "./familiar-context.mjs";
import fluencyContext from "./fluency-context.mjs";
import hackContext from "./hack-context.mjs";
import holidayContext from "./holiday-context.mjs";
import imbuementContext from "./imbuement-context.mjs";
import insanityContext from "./insanity-context.mjs";
import mountContext from "./mount-context.mjs";
import pactContext from "./pact-context.mjs";
import powerContext from "./power-context.mjs";
import propertyContext from "./property-context.mjs";
import rankContext from "./rank-context.mjs";
import resourceContext from "./resource-context.mjs";
import scarContext from "./scar-context.mjs";
import sorceryContext from "./sorcery-context.mjs";
import speciesContext from "./species-context.mjs";

/** @returns {Record<string, string>} */
export function effectContext() {
  const context = {
    ...commonContext(),
    ...abilityContext(),
    ...attunementContext(),
    ...conditionContext(),
    ...consequenceContext(),
    ...coverContext(),
    ...fluencyContext(),
    ...hackContext(),
    ...holidayContext(),
    ...imbuementContext(),
    ...insanityContext(),
    ...propertyContext(),
    ...resourceContext(),
  };
  Hooks.callAll("teriock.buildEffectRollContext", context);
  return context;
}

/** @returns {Record<string, string>} */
export function itemContext() {
  const context = {
    ...commonContext(),
    ...archetypeContext(),
    ...armamentContext(),
    ...backstoryContext(),
    ...blessingContext(),
    ...curseContext(),
    ...familiarContext(),
    ...mountContext(),
    ...pactContext(),
    ...powerContext(),
    ...rankContext(),
    ...scarContext(),
    ...sorceryContext(),
    ...speciesContext(),
  };
  Hooks.callAll("teriock.buildItemRollContext", context);
  return context;
}

/**
 * Local qualifiers see a single candidate's local data.
 * @returns {Record<string, string>}
 */
export default function childContext() {
  const context = { ...effectContext(), ...itemContext() };
  Hooks.callAll("teriock.buildChildRollContext", context);
  return context;
}
