import { UnitField } from "../../../data/fields/_module.mjs";
import { TimeUnitModel } from "../../../data/models/unit-models/_module.mjs";
import { checkActors, makeIconClass, nextDawnDusk } from "../../../utils/_module.mjs";
import { TeriockDialog } from "../../api/_module.mjs";
import { DocumentSelector } from "../../dialogs/_module.mjs";
import { HTMLDocumentIdElement } from "../../elements/_module.mjs";
import { TeriockTextEditor } from "../../ux/_module.mjs";

const { fields } = foundry.data;
const { FormDataExtended } = foundry.applications.ux;
const { AbstractSidebarTab } = foundry.applications.sidebar;
const { HandlebarsApplicationMixin } = foundry.applications.api;

/**
 * @import { ApplicationConfiguration } from "@client/applications/_types.mjs";
 * @import * as hookEvents from "@client/hooks.mjs";
 */

/**
 * @typedef SidebarTriggerEntry
 * @property {"characters"|"relevant"} actors - Actors that can be selected.
 * @property {"characters"|"relevant"} checked - Actors that are selected by default.
 * @property {boolean} [passesTime] - Whether this can also cause time to pass.
 * @property {Teriock.System.TimeTrigger} trigger - The trigger this fires.
 */

/**
 * Gives the GM buttons to fire triggers for various actors.
 * @extends {AbstractSidebarTab}
 * @mixes HandlebarsApplication
 */
export default class TeriockWorldTab extends HandlebarsApplicationMixin(AbstractSidebarTab) {
  /**
   * Make checkboxes for the time triggers that automatically fire as time passes.
   * @param {string} rootId
   * @returns {HTMLDivElement}
   */
  static #makeAutomaticTimeTriggersGroup(rootId) {
    const setting = game.settings.settings.get("teriock.automaticTimeTriggers");
    return setting.type.toFormGroup({ hint: setting.hint, label: setting.name, localize: true, rootId }, {
      columns: 3,
      name: "automaticTimeTriggers",
      type: "checkboxes",
      value: Array.from(game.settings.get("teriock", "automaticTimeTriggers")),
    });
  }

  /**
   * Select actors to run a command on their user's clients.
   * @param {PointerEvent} _event
   * @param {HTMLElement} target
   */
  static async #onFire(_event, target) {
    await this.constructor.fire(target.dataset.group, target.dataset.trigger);
  }

  /**
   * Advance world time forwards or backwards.
   * @param {PointerEvent} _event
   * @param {HTMLElement} target
   * @this {TeriockWorldTab}
   */
  static async #onPassTime(_event, target) {
    const { direction } = target.dataset;
    const rootId = foundry.utils.randomID();
    const container = document.createElement("div");
    container.className = "teriock-form-container";
    container.append(
      new UnitField(TimeUnitModel).toFormGroup({
        label: "TERIOCK.TRIGGERS.SIDEBAR.FIELDS.time.label",
        localize: true,
        rootId,
      }, { name: "time", value: this.#passTime }),
    );
    if (direction === "forwards") { container.append(TeriockWorldTab.#makeAutomaticTimeTriggersGroup(rootId)); }
    const content = document.createElement("div");
    content.append(container);
    const data = await TeriockDialog.prompt({
      content,
      ok: { callback: (_event, button) => foundry.utils.expandObject(new FormDataExtended(button.form).object) },
      window: {
        icon: makeIconClass(TERIOCK.DISPLAY.icons.manifest.time[direction], "title"),
        title: `TERIOCK.TRIGGERS.SIDEBAR.${direction}`,
      },
    });
    if (!data) { return; }
    this.#passTime = data.time;
    const model = new TimeUnitModel(data.time);
    if (model.value <= 0) { return; }
    await game.time.advance(direction === "backwards" ? -model.value : model.value, {
      teriock: { automaticTimeTriggers: data.automaticTimeTriggers },
    });
    ui.notifications.info(`TERIOCK.TRIGGERS.SIDEBAR.NOTIFICATIONS.${direction}`, {
      format: { time: model.label.toLocaleLowerCase() },
      localize: true,
    });
  }

  /**
   * Update world settings.
   * @param {SubmitEvent} _event
   * @param {HTMLFormElement} _form
   * @param {FormDataExtended} formData
   */
  static async #onSubmit(_event, _form, formData) {
    for (const [key, value] of Object.entries(formData.object)) { await game.settings.set("teriock", key, value); }
  }

  /**
   * Apply or remove world effects.
   * @param {PointerEvent} event
   * @param {HTMLElement} target
   */
  static async #onWorldEffects(event, target) {
    const actors = game.actors.selected;
    if (!checkActors(actors)) { return; }
    const setting = game.settings.get("teriock", "worldEffects", { document: true });
    const prefix = "TERIOCK.ACTIVATIONS.AddDocuments.NOTIFICATIONS";
    if ((target.dataset.action === "removeWorldEffects") !== (event.button === 2)) {
      const operations = [];
      for (const actor of actors) {
        const applied = (await actor.children.getContents()).filter(c =>
          c.getFlag("teriock", "createdBy") === setting.uuid
        );
        for (const [documentName, docs] of Map.groupBy(applied, c => c.documentName)) {
          operations.push(actor.getDeleteChildDocumentsOperation(documentName, docs.map(c => c.id)));
        }
      }
      if (!operations.length) {
        ui.notifications.warn(`${prefix}.notRemoved`, { localize: true });
        return;
      }
      await foundry.documents.modifyBatch(operations);
      ui.notifications.success(`${prefix}.removed`, { localize: true });
      return;
    }
    const sources = (await Promise.all(Array.from(setting.value).map(uuid => fromUuid(uuid)))).filter(d =>
      ["ActiveEffect", "Item"].includes(d?.documentName)
    );
    const selected = await DocumentSelector.selectMulti(sources, {
      checked: sources.map(d => d.uuid),
      icon: makeIconClass(TERIOCK.DISPLAY.icons.manifest.ui.apply, "title"),
      title: _loc("TERIOCK.TRIGGERS.SIDEBAR.applyWorldEffects"),
    });
    if (!selected?.length) { return; }
    const operations = [];
    for (const [documentName, docs] of Map.groupBy(selected, d => d.documentName)) {
      const data = docs.map(d => {
        const obj = d.toObject(true);
        foundry.utils.setProperty(obj, "system._sup", null);
        foundry.utils.setProperty(obj, "flags.teriock.createdBy", setting.uuid);
        return obj;
      });
      for (const actor of actors) {
        operations.push(actor.getCreateChildDocumentsOperation(documentName, foundry.utils.deepClone(data)));
      }
    }
    await foundry.documents.modifyBatch(operations);
    ui.notifications.success(`${prefix}.added`, { localize: true });
  }

  /** @type {Partial<ApplicationConfiguration>} */
  static DEFAULT_OPTIONS = {
    actions: {
      applyWorldEffects: { buttons: [0, 2], handler: this.#onWorldEffects },
      fire: this.#onFire,
      passTime: this.#onPassTime,
      removeWorldEffects: { buttons: [0, 2], handler: this.#onWorldEffects },
    },
    classes: ["settings-sidebar"],
    form: { closeOnSubmit: false, handler: this.#onSubmit, submitOnChange: true },
    tag: "form",
    window: { title: "TERIOCK.TRIGGERS.SIDEBAR.label" },
  };

  /** @type {Record<string, SidebarTriggerEntry[]>} */
  static GROUPS = {
    time: [{ actors: "relevant", checked: "relevant", trigger: "dawn" }, {
      actors: "relevant",
      checked: "relevant",
      trigger: "dusk",
    }],

    resting: [{ actors: "relevant", checked: "characters", passesTime: true, trigger: "shortRest" }, {
      actors: "relevant",
      checked: "characters",
      passesTime: true,
      trigger: "longRest",
    }],

    session: [{ actors: "characters", checked: "characters", trigger: "sessionStart" }, {
      actors: "characters",
      checked: "characters",
      trigger: "sessionEnd",
    }],
  };

  /** @inheritDoc */
  static PARTS = {
    header: { template: "teriock/sidebar/world/header" },
    ...Object.fromEntries(
      Object.keys(this.GROUPS).map(group => [group, { template: "teriock/sidebar/world/sections" }]),
    ),
    settings: { template: "teriock/sidebar/world/sections" },
    description: { template: "teriock/sidebar/world/description" },
  };

  /** @inheritDoc */
  static tabName = "world";

  /**
   * Fire a trigger for actors on their user's clients.
   * @param {string} group - The {@link TeriockWorldTab.GROUPS} key.
   * @param {Teriock.System.TimeTrigger} trigger
   */
  static async fire(group, trigger) {
    const { actors, checked, passesTime } = this.GROUPS[group].find(e => e.trigger === trigger);
    let data = {};
    const triggerLabel = TERIOCK.CONFIG.trigger.time.choices[trigger];
    const prefix = "TERIOCK.TRIGGERS.SIDEBAR.FIELDS";
    const rootId = foundry.utils.randomID();
    const container = document.createElement("div");
    container.className = "teriock-form-container";
    if (passesTime) {
      const key = `${trigger}Time`;
      container.append(
        new fields.BooleanField().toFormGroup({
          hint: `${prefix}.passTime.hint`,
          label: `${prefix}.passTime.label`,
          localize: true,
          rootId,
        }, { name: "passTime", value: true }),
        game.settings.settings.get(`teriock.${key}`).type.toFormGroup({
          hint: `${prefix}.time.hint`,
          label: `${prefix}.time.label`,
          localize: true,
          rootId,
        }, { name: "time", value: game.settings.get("teriock", key) }),
        TeriockWorldTab.#makeAutomaticTimeTriggersGroup(rootId),
      );
    }
    const content = document.createElement("div");
    if (container.childElementCount) { content.append(container); }
    const selected = await DocumentSelector.selectMulti(game.actors[actors], {
      checked: game.actors[checked].map(a => a.uuid),
      content,
      icon: makeIconClass(TERIOCK.CONFIG.command[trigger].icon, "title"),
      noDocumentsMessage: _loc("TERIOCK.TRIGGERS.SIDEBAR.NOTIFICATIONS.noActors", {
        trigger: triggerLabel.toLocaleLowerCase(),
      }),
      title: triggerLabel,
      onConfirm: (_event, button) => {
        data = foundry.utils.expandObject(new FormDataExtended(button.form).object);
      },
      render: (_event, dialog) => {
        const passTime = dialog.form.elements.namedItem("passTime");
        if (!passTime) { return; }
        const groups = ["time", "automaticTimeTriggers"].map(n =>
          dialog.form.elements.namedItem(n).closest(".form-group")
        );
        const toggle = () => {
          for (const group of groups) { group.hidden = !passTime.checked; }
        };
        passTime.addEventListener("change", toggle);
        toggle();
      },
    });
    if (!selected) { return; }
    if (data.passTime) {
      const time = new TimeUnitModel(data.time);
      if (time.value > 0) {
        await game.time.advance(time.value, { teriock: { automaticTimeTriggers: data.automaticTimeTriggers } });
        ui.notifications.info("TERIOCK.TRIGGERS.SIDEBAR.NOTIFICATIONS.forwards", {
          format: { time: time.label.toLocaleLowerCase() },
          localize: true,
        });
      }
    }
    for (const [user, userActors] of Map.groupBy(selected, a => a.triggerUser)) {
      user.query("teriock.runCommand", { keys: [trigger], uuids: userActors.map(a => a.uuid) }).catch(err =>
        console.error(`Failed to run ${trigger} for ${user.name}.`, err)
      );
    }
  }

  /** @type {{ raw: number, unit: string }} */
  #passTime = { raw: 10, unit: "minute" };

  /** @inheritDoc */
  _configureRenderParts(options) {
    const parts = super._configureRenderParts(options);
    if (!game.user.isGM) {
      for (const group of Object.keys(this.constructor.GROUPS)) { delete parts[group]; }
    }
    if (!game.world.description) { delete parts.description; }
    return parts;
  }

  /** @inheritDoc */
  async _prepareContext(options) {
    const [next] = nextDawnDusk(game.time.worldTime);
    const minute = TERIOCK.CONFIG.time.minute.convert();
    const remaining = Math.ceil((next.time - game.time.worldTime) / minute) * minute;
    return Object.assign(await super._prepareContext(options), {
      nextDawnDusk: {
        icon: makeIconClass(TERIOCK.CONFIG.command[next.trigger].icon, "button"),
        label: _loc("TERIOCK.TRIGGERS.SIDEBAR.untilTrigger", {
          time: game.time.calendar.format(remaining, "duration", { maxTerms: 2 }),
          trigger: TERIOCK.CONFIG.trigger.time.choices[next.trigger],
        }),
      },
      worldTime: game.time.calendar.format(undefined, "date"),
      worldTitle: game.world.title,
    });
  }

  /** @inheritDoc */
  async _preparePartContext(partId, context, options) {
    context = await super._preparePartContext(partId, context, options);
    if (partId === "description") { context.description = await TeriockTextEditor.enrichHTML(game.world.description); }
    if (partId === "settings") {
      const disabled = !game.user.isGM;
      const settings = {
        relevantActors: {
          input: (_field, config) => HTMLDocumentIdElement.create({ ...config, uuids: game.actors.map(a => a.uuid) }),
        },
        terrains: {},
        worldEffects: {
          buttons: [{
            action: "applyWorldEffects",
            icon: makeIconClass(TERIOCK.DISPLAY.icons.manifest.ui.apply, "button"),
            label: "TERIOCK.ACTIVATIONS.AddDocuments.BUTTON.generic",
            type: "button",
          }, {
            action: "removeWorldEffects",
            icon: makeIconClass(TERIOCK.DISPLAY.icons.manifest.ui.undo, "button"),
            label: "TERIOCK.COMMON.Remove",
            type: "button",
          }],
        },
      };
      if (disabled) { delete settings.relevantActors; }
      context.sections = Object.entries(settings).map(([key, entry]) => {
        const { hint, name, type } = game.settings.settings.get(`teriock.${key}`);
        const value = Array.from(game.settings.get("teriock", key));
        return { ...entry, disabled, field: type, hint, label: name, name: key, value };
      });
    }
    const triggers = this.constructor.GROUPS[partId];
    if (triggers) {
      context.sections = [{
        buttons: triggers.map(({ trigger }) => ({
          action: "fire",
          data: { group: partId, trigger },
          icon: makeIconClass(TERIOCK.CONFIG.command[trigger].icon, "button"),
          label: TERIOCK.CONFIG.trigger.time.choices[trigger],
          type: "button",
        })),
        label: `TERIOCK.TRIGGERS.SIDEBAR.${partId}`,
      }];
    }
    if (partId === "time") {
      context.sections[0].buttons.unshift(
        ...["backwards", "forwards"].map(direction => ({
          action: "passTime",
          data: { direction },
          icon: makeIconClass(TERIOCK.DISPLAY.icons.manifest.time[direction], "button"),
          label: `TERIOCK.TRIGGERS.SIDEBAR.${direction}`,
          type: "button",
        })),
      );
    }
    return context;
  }
}

/**
 * Re-render the world settings so new actors can be marked as relevant.
 * @param {TeriockActor} actor
 * @see {@link hookEvents.createDocument}
 */
function renderRelevantActors(actor) {
  if (game.user.isGM && !actor.pack) { ui.world?.render({ parts: ["settings"] }); }
}
Hooks.on("createActor", renderRelevantActors);

/**
 * Remove a deleted actor from the relevant actors setting.
 * @param {TeriockActor} actor
 * @see {@link hookEvents.deleteDocument}
 */
function cleanRelevantActors(actor) {
  const relevant = game.settings.get("teriock", "relevantActors");
  if (game.user.isActiveGM && !actor.pack && relevant.has(actor.id)) {
    game.settings.set("teriock", "relevantActors", relevant.difference(new Set([actor.id])));
  }
}
Hooks.on("deleteActor", cleanRelevantActors);

/**
 * Refresh the time displayed in the world tab.
 * @see {@link hookEvents.updateWorldTime}
 */
function renderWorldTime() {
  ui.world?.render({ parts: ["header"] });
}
Hooks.on("updateWorldTime", renderWorldTime);

Hooks.once("teriock.identifiersInit", () => ui.world?.render({ parts: ["settings"] }));
