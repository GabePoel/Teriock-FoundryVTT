import { AffinityMatcher } from "../../../../applications/dialogs/_module.mjs";
import { HarmRoll } from "../../../../dice/rolls/_module.mjs";
import { checkActors, mergeMetadata, prefixObject, toSlug } from "../../../../utils/_module.mjs";
import { PseudoCollectionField } from "../../../fields/_module.mjs";
import { Panel } from "../../../pseudo-documents/_module.mjs";
import { BaseActivation } from "../../../pseudo-documents/activations/abstract/_module.mjs";
import BaseMessageSystem from "../base-message-system/base-message-system.mjs";

const { fields } = foundry.data;

/**
 * @import { DataSchema } from "@common/abstract/_types.mjs";
 */

/**
 * Interactive chat message data model.
 */
export default class InteractiveSystem extends BaseMessageSystem {
  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, {
    pseudos: { Activation: "system.activations", Panel: "system.panels" },
    type: "interactive",
  });

  /**
   * @inheritDoc
   * @returns {DataSchema}
   */
  static defineSchema() {
    return Object.assign(super.defineSchema(), {
      activations: new PseudoCollectionField(BaseActivation),
      ammunition: new fields.DocumentUUIDField({ type: "Item" }),
      armament: new fields.DocumentUUIDField({ type: "Item" }),
      img: new fields.FilePathField({ categories: ["IMAGE", "VIDEO"] }),
      origin: new fields.DocumentUUIDField(),
      panels: new PseudoCollectionField(Panel),
      restrictVisibility: new fields.BooleanField({ initial: true }),
      rollData: new fields.TypedObjectField(new fields.AnyField(), { expandKeys: false }),
      tags: new fields.ArrayField(new fields.StringField()),
      targets: new fields.ArrayField(
        new fields.SchemaField({
          actorUuid: new fields.DocumentUUIDField({ initial: null, nullable: true, type: "Actor" }),
          img: new fields.FilePathField({ categories: ["IMAGE", "VIDEO"] }),
          name: new fields.StringField(),
          rollIds: new fields.SetField(new fields.DocumentIdField()),
          tokenUuid: new fields.DocumentUUIDField({ initial: null, nullable: true, type: "Token" }),
        }),
      ),
    });
  }

  /**
   * Enriched panel context.
   * @returns {Promise<Teriock.Panels.PanelParts[]>}
   */
  async #preparePanelContext() {
    if (!this.parent.isContentVisible) { return [TERIOCK.DISPLAY.panels.common.unknown]; }
    const relativeTo = await fromUuid(this.origin) ?? this.parent.speakerActor;
    return Promise.all(
      this.panels.map(p => p?.prepareContext({ relativeTo, secrets: relativeTo?.isOwner ?? game.user.isGM })),
    );
  }

  /**
   * The default collapse state for this message's panels.
   * @returns {boolean}
   */
  get collapsedByDefault() {
    const defaultCollapse = game.settings.get("teriock", "defaultPanelCollapseState");
    if (defaultCollapse === "closed") { return true; }
    else if (defaultCollapse === "open") { return false; }
    return this.age >= game.settings.get("teriock", "autoPanelCollapseTime").value * 1000;
  }

  /**
   * Show activations.
   * @returns {boolean}
   */
  get showActivations() {
    return this.activations.some(a => a?.visible) && this.parent.isContentVisible;
  }

  /**
   * Show the check affinities button.
   * @returns {boolean}
   */
  get showAffinities() {
    return this.parent.isContentVisible;
  }

  /**
   * Show panels.
   * @returns {0|boolean}
   */
  get showPanels() {
    return this.panels.size && (this.parent.isAuthor || this.parent.isContentVisible);
  }

  /**
   * Show tags.
   * @returns {boolean}
   */
  get showTags() {
    return this.tags.length && this.parent.isContentVisible;
  }

  /** @inheritDoc */
  get visible() {
    if (this.restrictVisibility && this.parent.whisper.length) {
      return this.parent.isAuthor || this.parent.whisper.includes(game.user.id);
    }
    return super.visible;
  }

  /** @inheritDoc */
  async _onRender(context, options) {
    await super._onRender(context, options);
    const element = options.element;
    if (!element) { return; }
    if (this.collapsedByDefault) {
      element.querySelectorAll(".collapsible").forEach(el => {
        el.classList.toggle("collapsed", true);
      });
    }
  }

  /**
   * Check before an Activation activates. Cancels if this returns `false`.
   * @param {BaseActivation} _activation
   * @returns {Promise<false|void>}
   */
  async _preActivateActivation(_activation) {}

  /** @inheritDoc */
  async _prepareContext(options = {}) {
    await game.teriock.identifiers.initializing;
    return Object.assign(await super._prepareContext(options), {
      activations: this.activations.filter(a => a?.visible),
      hideContent: !this.parent.isContentVisible && !this.parent.rolls.length,
      panels: await this.#preparePanelContext(),
      showActivations: this.showActivations,
      showAffinities: this.showAffinities,
      showPanels: this.showPanels,
      showTags: this.showTags,
      targets: this.parent.isContentVisible
        ? this.targets.filter(t => !this.parent.rolls.some(r => t.rollIds.has(r.id)))
        : [],
    });
  }

  /**
   * Open a dialog listing an actor's affinities that match this message.
   * @param {TeriockActor} [actor]
   * @returns {Promise<void>}
   */
  async checkAffinities(actor) {
    actor ??= game.actors.default;
    if (!checkActors(actor)) { return; }
    const rollData = await this.rebuildExecutionRollData();
    if (!actor.system.affinities.active.some(a => a.isPassive && a.matches(rollData))) {
      ui.notifications.info("TERIOCK.MESSAGE.Affinities.none", { format: { name: actor.name }, localize: true });
      return;
    }
    await AffinityMatcher.create({ document: actor, message: this.parent });
  }

  /**
   * Rebuild the roll data from the execution that created this.
   * @returns {Promise<object>}
   */
  async rebuildExecutionRollData() {
    // Roll data for actor
    const rollData = this.parent.speakerActor?.getRollData() ?? {};
    // Roll data for origin document
    const origin = await fromUuid(this.origin);
    if (origin && origin.documentName !== "JournalEntryPage") {
      const originData = origin.system.getLocalRollData();
      Object.assign(rollData, prefixObject(originData, "exec"));
      if (origin.type === "ability") { Object.assign(rollData, prefixObject(originData, "ability")); }
    }
    // Roll data for ammunition
    const ammunition = await fromUuid(this.ammunition);
    if (ammunition) { Object.assign(rollData, prefixObject(ammunition.system.getLocalRollData(), "ammunition")); }
    // Roll data for armament
    const armament = await fromUuid(this.armament);
    if (armament) { Object.assign(rollData, prefixObject(armament.system.getLocalRollData(), "armament")); }
    // Roll data for execution
    Object.assign(rollData, this.rollData);
    // Roll data for applied statuses
    for (const activation of this.activations.filter(a => a?.type === "apply" && a.options.status)) {
      const status = activation.options.status;
      const [type, slug] = status.includes(":") ? status.split(":") : ["condition", toSlug(status)];
      rollData[`apply.${type}.${slug}`] = 1;
    }
    // Roll data for damage and drain types
    for (const roll of this.parent.rolls.filter(r => r instanceof HarmRoll)) {
      const commands = roll.commands.filter(c => ["damage", "drain"].includes(c));
      for (const command of commands) {
        for (const type of roll.harmIdentifiers.filter(Boolean)) { rollData[`${command}.${type}`] = 1; }
      }
    }
    return rollData;
  }
}
