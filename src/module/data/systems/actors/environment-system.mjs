import { mergeMetadata } from "../../../utils/_module.mjs";
import { BaseActorSystem } from "./abstract/_module.mjs";

export default class EnvironmentSystem extends BaseActorSystem {
  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, {
    childTypes: super.metadata.childTypes.filter(t =>
      ![
        "archetype",
        "attunement",
        "backstory",
        "body",
        "familiar",
        "fluency",
        "mount",
        "rank",
        "scar",
        "sorcery",
        "species",
      ].includes(t)
    ),
    icon: TERIOCK.DISPLAY.icons.manifest.document.environment,
    img: TERIOCK.DISPLAY.thumbnails.manifest.document.environment,
    labelPlural: "TYPES.Actor.environments",
    playable: false,
    type: "environment",
  });

  /** @inheritDoc */
  get _attributeChips() {
    return [];
  }

  /** @inheritDoc */
  async _preCreate(data, options, user) {
    const yes = await super._preCreate(data, options, user);
    if (yes === false) { return false; }

    const BAR = { attribute: null, type: null, value: null };

    this.parent.updateSource(
      foundry.utils.mergeObject({
        effects: [foundry.utils.deepClone(TERIOCK.CONFIG.effect.common.conditionImmunity)],
        items: [{ name: _loc("TERIOCK.ENVIRONMENT.Power"), type: "power" }],
        prototypeToken: {
          actorLink: false,
          bar1: BAR,
          bar2: BAR,
          displayBars: CONST.TOKEN_DISPLAY_MODES.NONE,
          displayName: CONST.TOKEN_DISPLAY_MODES.NONE,
          disposition: CONST.TOKEN_DISPOSITIONS.NEUTRAL,
        },
        system: { scaling: { basis: "br", br: 1 } },
      }, data),
    );
  }
}
