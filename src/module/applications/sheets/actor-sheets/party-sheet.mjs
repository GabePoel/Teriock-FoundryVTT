import { FluencyPreviewModel } from "../../../data/models/preview-models/_module.mjs";
import { FluencySystem } from "../../../data/systems/effects/_module.mjs";
import { checkEditable, dotJoin, makeIconClass } from "../../../utils/_module.mjs";
import { TeriockDialog } from "../../api/_module.mjs";
import { TeriockDragDrop } from "../../ux/_module.mjs";
import InventorySheet from "./inventory-sheet.mjs";

/**
 * @import { ApplicationConfiguration, ApplicationTabsConfiguration } from "@client/applications/_types.mjs";
 * @import { HandlebarsTemplatePart } from "@client/applications/api/handlebars-application.mjs";
 */

/**
 * Party sheet.
 * @property {TeriockActor<"party">} actor
 * @property {TeriockActor<"party">} document
 */
export default class PartySheet extends InventorySheet {
  /**
   * Opens a member's sheet unless the click was on one of its bar inputs.
   * @param {PointerEvent} event
   * @param {HTMLElement} target
   * @returns {Promise<void>}
   */
  static async #onOpenMember(event, target) {
    if (event.target.closest(".actor-bar-overlay-inputs")) { return; }
    await game.actors.get(target.dataset.id)?.sheet.render(true);
  }

  /**
   * Removes a member from the party after confirmation.
   * @param {PointerEvent} _event
   * @param {HTMLElement} target
   * @returns {Promise<void>}
   */
  static async #onRemoveMember(_event, target) {
    const actor = game.actors.get(target.dataset.id);
    if (!actor || !checkEditable(this)) { return; }
    await TeriockDialog.confirm({
      content: `<p>${_loc("TERIOCK.PARTY.RemoveMemberContent", { name: actor.name, party: this.document.name })}</p>`,
      window: {
        icon: makeIconClass(TERIOCK.DISPLAY.icons.manifest.combat.leaveGroup, "title"),
        title: _loc("TERIOCK.PARTY.RemoveMemberTitle"),
      },
      yes: { callback: () => this.document.system.removeMember(actor) },
    });
  }

  /**
   * Rolls a tradecraft check through the party member that's best at it.
   * @param {PointerEvent} event
   * @param {HTMLElement} target
   * @returns {Promise<void>}
   */
  static async #onRollTradecraft(event, target) {
    const actor = game.actors.get(target.dataset.id);
    if (!actor) { return; }
    if (!actor.isOwner) {
      ui.notifications.warn("TERIOCK.WARNING.NotOwner", { localize: true });
      return;
    }
    await actor.run("tradecraft", { event, tradecraft: target.dataset.tradecraft });
  }

  /**
   * Prompts a member to take some amount of something like damage or drain.
   * @param {PointerEvent} _event
   * @param {HTMLElement} target
   * @returns {Promise<void>}
   */
  static async #onTakeMemberCommand(_event, target) {
    const actor = game.actors.get(target.dataset.id);
    if (!actor) { return; }
    if (!actor.isOwner) {
      ui.notifications.warn("TERIOCK.WARNING.NotOwner", { localize: true });
      return;
    }
    await actor.run(target.dataset.command, { showDialog: true });
  }

  /**
   * @this {PartySheet}
   * @returns {Promise<Teriock.Previews.PreviewGroup[]>}
   */
  static async #previewGroupFluency() {
    return [{
      docs: this.document.system.getVisibleActors("fluencies").flatMap(a => a.previewed.getTypeSync("fluency")),
      empty: _loc("TYPES.ActiveEffect.fluencies").toLocaleLowerCase(game.i18n.lang),
      sortable: false,
      parts: doc => ({
        action: doc.actor?.isOwner ? "executeDoc" : null,
        executable: Boolean(doc.actor?.isOwner),
        source: doc.actor?.name,
      }),
    }];
  }

  /** @type {Partial<ApplicationConfiguration & Teriock.Sheet._SheetConfiguration>} */
  static DEFAULT_OPTIONS = {
    actions: {
      openMember: this.#onOpenMember,
      removeMember: this.#onRemoveMember,
      rollTradecraft: { buttons: [0, 2], handler: this.#onRollTradecraft },
      takeMemberCommand: this.#onTakeMemberCommand,
    },
    classes: ["party-sheet"],
    position: { height: 650, width: 600 },
  };

  /** @type {Record<string, HandlebarsTemplatePart & Teriock.Sheet._TemplatePart>} */
  static PARTS = {
    header: super.PARTS.header,
    members: { scrollable: [""], template: "teriock/sheets/actors/tabs/members-tab" },
    tradecrafts: {
      scrollable: [""],
      template: "teriock/sheets/actors/tabs/tradecrafts-tab",
      teriock: { previews: ["tradecrafts"] },
    },
    inventory: super.PARTS.inventory,
    details: super.PARTS.details,
  };

  /** @type {Record<string, Teriock.Previews.PreviewConfig>} */
  static PREVIEWS = {
    ...super.PREVIEWS,
    tradecrafts: {
      data: { display: { size: "small" } },
      groups: this.#previewGroupFluency,
      model: FluencyPreviewModel,
    },
  };

  /** @type {Record<string, Partial<ApplicationTabsConfiguration>>} */
  static TABS = {
    primary: {
      ...super.TABS.primary,
      initial: "members",
      tabs: [{ icon: makeIconClass(TERIOCK.DISPLAY.icons.manifest.document.party, "solid"), id: "members" }, {
        icon: makeIconClass(FluencySystem.metadata.icon, "solid"),
        id: "tradecrafts",
      }, ...super.TABS.primary.tabs],
    },
  };

  /**
   * Update a member from an input without submitting the party form.
   * @param {Event} event
   * @returns {Promise<void>}
   */
  async #onChangeMemberInput(event) {
    event.stopPropagation();
    const input = /** @type {HTMLInputElement} */ (event.currentTarget);
    const actor = game.actors.get(input.dataset.id);
    if (!actor?.isOwner) { return; }
    await actor.update({ [input.dataset.name]: Number(input.value) });
  }

  /** @inheritDoc */
  _attachPartListeners(partId, htmlElement, options) {
    super._attachPartListeners(partId, htmlElement, options);
    if (partId !== "members") { return; }
    for (const input of htmlElement.querySelectorAll(".party-member-input")) {
      input.addEventListener("change", this.#onChangeMemberInput.bind(this));
    }
  }

  /** @inheritDoc */
  _configureRenderOptions(options) {
    if (options.parts?.some(part => !(part in this.constructor.PARTS))) { options.parts = undefined; }
    super._configureRenderOptions(options);
  }

  /** @inheritDoc */
  _getDropRejections(options) {
    const document = options.document;
    if (document?.documentName !== "Actor") { return super._getDropRejections(options); }
    return { member: () => !this.document.system.canAddMember(document), notEditable: () => !this.isEditable };
  }

  /** @inheritDoc */
  _onClose(options) {
    super._onClose(options);
    for (const actor of this.document.system.actors) { delete actor.apps[this.id]; }
  }

  /** @inheritDoc */
  async _onDragOver(event) {
    await super._onDragOver(event);
    if (event.dataTransfer.dropEffect === "none" || this._fieldDropTarget(event)) { return; }
    if (TeriockDragDrop.payload?.document?.documentName === "Actor") { this._revealDragTab("members", "primary"); }
  }

  /** @inheritDoc */
  async _onDropData(event, dropData) {
    if (dropData.type !== "Actor") { return super._onDropData(event, dropData); }
    const actor = await foundry.utils.getDocumentClass("Actor").fromDropData(dropData);
    if (!this._validateDrop({ document: actor })) { return; }
    await this.document.system.addMember(actor);
  }

  /** @inheritDoc */
  async _onRender(context, options) {
    await super._onRender(context, options);
    for (const actor of this.document.system.actors) { actor.apps[this.id] = this; }
  }

  /** @inheritDoc */
  async _preparePartContext(partId, context, options) {
    context = await super._preparePartContext(partId, context, options);
    if (partId === "members") {
      const actors = this.document.system.getVisibleActors("members");
      const labels = "TERIOCK.ACTOR.SCALED";
      context.members = actors.map(actor => {
        const { scaling } = actor.system;
        return {
          actor,
          bars: context.barStats.map(key => this._prepareBar(key, actor.system)),
          scaling: dotJoin([
            _loc(`${labels}.lvl`, { number: scaling.lvl }),
            scaling.basis === "br" && _loc(`${labels}.br`, { number: scaling.br }),
            _loc(`${labels}.rank`, { number: scaling.rank }),
            _loc(`${labels}.pro`, { number: scaling.p }),
            _loc(`${labels}.flu`, { number: scaling.f }),
          ]),
        };
      });
    } else if (partId === "tradecrafts") {
      const { competence, tradecraft } = TERIOCK.CONFIG;
      const actors = this.document.system.getVisibleActors("tradecrafts");
      context.party = true;
      context.tradecraftPanels = TERIOCK.CONFIG.display.tradecraftPanels.map((panel, i) => ({
        direction: i % 2 ? "RIGHT" : "LEFT",
        label: tradecraft.fields[panel.field].label,
        tradecrafts: panel.tradecrafts.map(key => {
          const modifiers = (actors.length ? actors : [this.document]).map(a => a.system.tradecrafts[key]);
          const values = modifiers.map(m => m.value);
          const index = values.indexOf(Math.max(...values));
          const modifier = modifiers[index];
          return {
            ...tradecraft.tradecrafts[key],
            actor: actors[index],
            competenceIconClass:
              competence
                .levels[
                  Math.clamp(
                    modifier.competence.raw ?? TERIOCK.CONST.COMPETENCE_LEVELS.NONE,
                    TERIOCK.CONST.COMPETENCE_LEVELS.NONE,
                    TERIOCK.CONST.COMPETENCE_LEVELS.FLUENT,
                  )
                ].simpleIconClass,
            key,
            modifier,
            score: Math.max(...modifiers.map(m => m.score)),
          };
        }),
      }));
    }
    return context;
  }
}
