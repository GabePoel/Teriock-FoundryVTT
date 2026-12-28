import { ThresholdRoll } from "../../../dice/rolls/_module.mjs";
import { makeIconClass, mixClasses, toClass } from "../../../utils/_module.mjs";
import { BaseApplicationMixin, DragDropApplicationMixin } from "../../api/mixins/_module.mjs";

/**
 * @import * as hookEvents from "@client/hooks.mjs";
 */

const { CombatTracker } = foundry.applications.sidebar.tabs;

/**
 * @extends {CombatTracker}
 * @mixes BaseApplication
 * @mixes DragDropApplication
 */
export default class TeriockCombatTracker
  extends mixClasses(CombatTracker, BaseApplicationMixin, DragDropApplicationMixin)
{
  /**
   * Toggle whether a CombatantGroup's members are shown.
   * @param {MouseEvent} event
   * @param {HTMLElement} target
   * @category Groups
   */
  static #onToggleGroup(event, target) {
    if (event.target.closest("button, .token-initiative")) { return; }
    const { collapsibles } = game.teriock;
    collapsibles.toggle(this, collapsibles.getId(target), { target });
  }

  /**
   * Toggle whether a Combatant still has a reaction.
   * @param {PointerEvent} _event
   * @param {HTMLElement} target
   * @returns {Promise<void>}
   */
  static async #onToggleReaction(_event, target) {
    const combatant = this.viewed?.combatants.get(target.closest("[data-combatant-id]").dataset.combatantId);
    if (!combatant) { return; }
    const defaultCombatant = combatant?.system?.defaultCombatant ?? combatant;
    await defaultCombatant.update({
      "system.reactions": defaultCombatant.system.reactions ? 0 : TERIOCK.CONFIG.combat.maxReactions,
    });
  }

  /** @inheritDoc */
  static DEFAULT_OPTIONS = {
    actions: { toggleReaction: this.#onToggleReaction },
    doubles: { toggleGroup: this.#onToggleGroup },
    teriock: {
      doubleClickDelay: 0,
      dragDrop: {
        selectors: {
          drag: ".combatant[data-combatant-id][data-owner], .combatant-group-header[data-owner]",
          drop: ".combat-tracker",
        },
      },
    },
  };

  /** @inheritDoc */
  static PARTS = { ...super.PARTS, tracker: { ...super.PARTS.tracker, template: "teriock/sidebar/combat-tracker" } };

  /**
   * Make the core target keybinding target every member of a hovered CombatantGroup.
   * @category Groups
   */
  static registerGroupTargeting() {
    const action = game.keybindings.actions.get("core.target");
    const { onDown } = action;
    action.onDown = context =>
      [ui.combat, ui.combat.popout].some(app => app?.targetHoveredGroup(!context.isShift)) || onDown(context);
    game.keybindings.initialize();
  }

  /** @type {UUID<TeriockCombatant|TeriockCombatantGroup>|null} */
  #draggedUuid = null;

  /**
   * The Combatant or CombatantGroup under a drag event.
   * @param {DragEvent} event
   * @returns {TeriockCombatant|TeriockCombatantGroup|null}
   */
  #getDropTarget(event) {
    const combat = this.viewed;
    return combat?.combatants.get(event.target.closest("[data-combatant-id]")?.dataset.combatantId)
      ?? combat?.groups.get(event.target.closest("[data-group-id]")?.dataset.groupId)
      ?? null;
  }

  /**
   * Whether all or only some of a CombatantGroup's tokens are controlled.
   * @param {TeriockCombatantGroup} group
   * @returns {"controlled"|"partially-controlled"|null}
   */
  #groupControlClass(group) {
    const tokens = [...group.members].filter(m => m.visible).map(m => m.token?.object).filter(Boolean);
    const count = tokens.filter(t => t.controlled).length;
    if (!count) { return null; }
    return count === tokens.length ? "controlled" : "partially-controlled";
  }

  /**
   * Mark the tracker entry that a dragged Combatant or CombatantGroup would join.
   * @param {HTMLElement|null} entry
   */
  #markDropTarget(entry) {
    for (const el of this.element.querySelectorAll(".combat-tracker > .drop-target")) {
      if (el !== entry) { el.classList.remove("drop-target"); }
    }
    entry?.classList.add("drop-target");
  }

  /**
   * Pan to the tokens and zoom out enough to see all of them.
   * @param {TeriockToken[]} tokens
   * @returns {Promise<boolean>}
   */
  #panToTokens(tokens) {
    const padding = canvas.grid.size;
    const left = Math.min(...tokens.map(t => t.bounds.left)) - padding;
    const right = Math.max(...tokens.map(t => t.bounds.right)) + padding;
    const top = Math.min(...tokens.map(t => t.bounds.top)) - padding;
    const bottom = Math.max(...tokens.map(t => t.bounds.bottom)) + padding;
    const [width, height] = canvas.screenDimensions;
    return canvas.animatePan({
      scale: Math.min(canvas.stage.scale.x, width / (right - left), height / (bottom - top)),
      x: (left + right) / 2,
      y: (top + bottom) / 2,
    });
  }

  /**
   * The event that triggered the next initiative roll.
   * @type {Teriock.Execution.ParsedEvent}
   */
  initiativeEvent = { data: {}, options: {} };

  /** @inheritDoc */
  get viewed() {
    return super.viewed;
  }

  /** @inheritDoc */
  set viewed(combat) {
    const previous = this.viewed;
    super.viewed = combat;
    if (this.isPopout || previous === this.viewed) { return; }
    previous?.updateCombatantActors();
    this.viewed?.updateCombatantActors();
  }

  /** @inheritDoc */
  _dropEffect(_event) {
    return this.#draggedUuid ? "copy" : "none";
  }

  /** @inheritDoc */
  _getEntryContextOptions() {
    const getCombatant = li => this.viewed?.combatants.get(li.dataset.combatantId);
    const options = super._getEntryContextOptions();
    // Clearing initiative has to go through Combat to clear CombatantGroup initiative
    const clearEntry = options.find(o => o.label === "COMBATANT.ACTIONS.Clear");
    if (clearEntry) { clearEntry.onClick = (_event, li) => this.viewed?.setInitiative(li.dataset.combatantId, null); }
    // Removing has to go through Combat to disband CombatantGroups in the same batch
    const removeEntry = options.find(o => o.label === "COMBATANT.ACTIONS.Remove");
    if (removeEntry) {
      removeEntry.onClick = (_event, li) => {
        const combatant = getCombatant(li);
        if (combatant) { return this.viewed.removeCombatants([combatant]); }
      };
    }
    return [{
      icon: makeIconClass(TERIOCK.DISPLAY.icons.manifest.combat.commander, "contextMenu"),
      label: "TERIOCK.COMBATANT_GROUP.ACTIONS.MakeCommander",
      onClick: (_event, li) => this.viewed?.setCommander(getCombatant(li)),
      visible: li => game.user.isGM && Boolean(getCombatant(li)?.isMinion),
    }, {
      icon: makeIconClass(TERIOCK.DISPLAY.icons.manifest.combat.leaveGroup, "contextMenu"),
      label: "TERIOCK.COMBATANT_GROUP.ACTIONS.LeaveGroup",
      onClick: (_event, li) => this.viewed?.leaveGroup(getCombatant(li)),
      visible: li => game.user.isGM && Boolean(getCombatant(li)?.group),
    }, {
      icon: makeIconClass(TERIOCK.DISPLAY.icons.manifest.combat.disbandGroup, "contextMenu"),
      label: "TERIOCK.COMBATANT_GROUP.ACTIONS.DisbandGroup",
      onClick: (_event, li) => this.viewed?.disbandGroup(getCombatant(li).group),
      visible: li => game.user.isGM && Boolean(getCombatant(li)?.group),
    }, ...options];
  }

  /**
   * Get context menu entries for CombatantGroups in the tracker.
   * @returns {ContextMenuEntry[]}
   * @category Groups
   */
  _getGroupContextOptions() {
    const getGroup = li => this.viewed?.groups.get(li.closest("[data-group-id]")?.dataset.groupId);
    return [{
      icon: "fa-solid fa-edit",
      label: "TERIOCK.COMBATANT_GROUP.ACTIONS.Update",
      onClick: (_event, li) =>
        getGroup(li)?.sheet.render({
          force: true,
          position: { left: window.innerWidth - 720, top: Math.min(li.offsetTop, window.innerHeight - 350) },
        }),
      visible: () => game.user.isGM,
    }, {
      icon: "fa-solid fa-arrow-rotate-left",
      label: "COMBATANT.ACTIONS.Clear",
      onClick: (_event, li) => getGroup(li)?.update({ initiative: null }, { teriock: { asGM: true } }),
      visible: li => game.user.isGM && Number.isFinite(getGroup(li)?.initiative),
    }, {
      icon: "fa-solid fa-dice-d20",
      label: "COMBATANT.ACTIONS.Reroll",
      onClick: (_event, li) => {
        const holder = getGroup(li)?.system.turnHolder;
        if (holder) { return this.viewed.rollInitiative([holder.id]); }
      },
      visible: () => game.user.isGM,
    }, {
      icon: makeIconClass(TERIOCK.DISPLAY.icons.manifest.combat.disbandGroup, "contextMenu"),
      label: "TERIOCK.COMBATANT_GROUP.ACTIONS.DisbandGroup",
      onClick: (_event, li) => {
        const group = getGroup(li);
        if (group) { return this.viewed.disbandGroup(group); }
      },
      visible: () => game.user.isGM,
    }, {
      icon: "fa-solid fa-trash",
      label: "TERIOCK.COMBATANT_GROUP.ACTIONS.RemoveAllCombatants",
      onClick: (_event, li) => {
        const group = getGroup(li);
        if (group) { return this.viewed.removeCombatants([...group.members]); }
      },
      visible: () => game.user.isGM,
    }];
  }

  /** @inheritDoc */
  async _onCombatantControl(event, target) {
    if (target.dataset.action === "rollInitiative") {
      this.initiativeEvent = ThresholdRoll.parseEvent(event);
    }
    const group = target.closest(".combatant-group-row")
      ? this.viewed?.groups.get(target.closest("[data-group-id]").dataset.groupId)
      : null;
    if (!group) { return super._onCombatantControl(event, target); }
    // CombatantGroup controls apply to all their members
    const members = [...group.members];
    switch (target.dataset.action) {
      case "panToCombatant": {
        if (!canvas.ready) { return; }
        const tokens = members.filter(m => m.visible).map(m => m.token?.object).filter(token =>
          token && this._isTokenVisible(token)
        );
        if (!tokens.length) { return ui.notifications.warn("COMBATANT.WarnNonVisibleToken", { localize: true }); }
        return this.#panToTokens(tokens);
      }
      case "toggleDefeated": {
        const defeated = !group.system.turnHolder.isDefeated;
        const statusId = CONFIG.specialStatusEffects.DEFEATED;
        const { _id } = CONFIG.statusEffects[statusId];
        const actors = new Set(members.map(m => m.actor).filter(a => a && a.effects.has(_id) !== defeated));
        const effect = defeated ? (await ActiveEffect.fromStatusEffect(statusId)).toObject() : null;
        if (effect) { foundry.utils.setProperty(effect, "flags.core.overlay", true); }
        return foundry.documents.modifyBatch([
          {
            action: "update",
            documentName: "Combatant",
            parent: this.viewed,
            updates: members.map(m => ({ _id: m.id, defeated })),
          },
          ...Array.from(actors, actor =>
            defeated
              ? { action: "create", data: [effect], documentName: "ActiveEffect", keepId: true, parent: actor }
              : { action: "delete", documentName: "ActiveEffect", ids: [_id], parent: actor }),
        ]);
      }
      case "toggleHidden":
        return this.viewed.updateEmbeddedDocuments(
          "Combatant",
          members.map(m => ({ _id: m.id, hidden: !group.hidden })),
        );
      default:
        return super._onCombatantControl(event, target);
    }
  }

  /**
   * Remove default hover handling.
   * @inheritDoc
   */
  _onCombatantHoverIn() {}

  /**
   * Remove default hover handling.
   * @inheritDoc
   */
  _onCombatantHoverOut() {}

  /** @inheritDoc */
  _onCombatantMouseDown(event, target) {
    if (event.type === "dblclick" || event.target.closest("input, button")) {
      return super._onCombatantMouseDown(event, target);
    }
    // CombatantGroups select all their members' tokens
    const combatants = target?.classList.contains("combatant-group-row")
      ? this.viewed?.groups.get(target.closest("[data-group-id]").dataset.groupId)?.members
      : [this.viewed?.combatants.get(target?.dataset.combatantId)];
    const tokens = [...(combatants ?? [])].map(c => c?.token?.object).filter(Boolean);
    // Shift clicking an entry whose tokens are all controlled releases them
    if (event.shiftKey && tokens.length && tokens.every(t => t.controlled)) {
      for (const token of tokens) { token.release(); }
      return;
    }
    const controlled = [];
    for (const token of tokens) {
      if (token.control({ releaseOthers: !event.shiftKey && !controlled.length })) { controlled.push(token); }
    }
    if (controlled.length) { this.#panToTokens(controlled); }
  }

  /** @inheritDoc */
  async _onDragEnd(event) {
    await super._onDragEnd(event);
    this.#draggedUuid = null;
    this.#markDropTarget(null);
  }

  /** @inheritDoc */
  async _onDragLeaveApplication(event) {
    await super._onDragLeaveApplication(event);
    this.#markDropTarget(null);
  }

  /** @inheritDoc */
  async _onDragOver(event) {
    await super._onDragOver(event);
    const entry = event.target.closest(".combat-tracker > *");
    const dragged = `[data-uuid="${this.#draggedUuid}"]`;
    const isOwnEntry = entry?.matches(dragged) || entry?.querySelector(dragged);
    const canJoin = game.users.activeGM && this.#draggedUuid && !isOwnEntry && this.#getDropTarget(event)?.isOwner;
    this.#markDropTarget(canJoin ? entry : null);
  }

  /** @inheritDoc */
  _onDragStart(event) {
    super._onDragStart(event);
    this.#draggedUuid = event.currentTarget.dataset.uuid;
  }

  /** @inheritDoc */
  async _onDrop(event) {
    await super._onDrop(event);
    this.#markDropTarget(null);
    const combat = this.viewed;
    const data = foundry.applications.ux.TextEditor.implementation.getDragEventData(event);
    const source = ["Combatant", "CombatantGroup"].includes(data.type) ? await fromUuid(data.uuid) : null;
    if (!combat || source?.parent !== combat || !game.users.activeGM) { return; }
    const target = this.#getDropTarget(event);
    if (!target) {
      return source.documentName === "Combatant" ? combat.leaveGroup(source, { asGM: true }) : undefined;
    }
    if (!target.isOwner) { return; }
    const { left, top } = event.target.closest(".combat-tracker > *").getBoundingClientRect();
    await combat.joinGroupDialog(source, target, { asGM: true, position: { left: left - 330, top, width: 320 } });
  }

  /** @inheritDoc */
  async _onFirstRender(context, options) {
    await super._onFirstRender(context, options);
    this._createContextMenu(this._getGroupContextOptions, ".combatant-group-row", {
      fixed: true,
      hookName: "getCombatantGroupContextOptions",
      parentClassHooks: false,
    });
  }

  /**
   * @inheritDoc
   * @version 371
   */
  _onUpdateInitiative(event) {
    const combat = this.viewed;
    const group = combat?.combatants.get(event.target.closest("[data-combatant-id]")?.dataset.combatantId)?.group
      ?? combat?.groups.get(event.target.closest("[data-group-id]")?.dataset.groupId);
    if (!group) { return super._onUpdateInitiative(event); }
    const raw = event.target.value;
    let initiative = raw ? Number(raw.replace(/^=/, "")) : null;
    if (/^[+-]/.test(raw)) {
      const delta = parseInt(raw);
      if (isNaN(delta)) { return; }
      initiative = group.initiative + delta;
    }
    return group.update({ initiative }, { teriock: { asGM: true } });
  }

  /** @inheritDoc */
  async _prepareCombatContext(context, options) {
    await super._prepareCombatContext(context, options);
    // Players can change the turn as long as they own its CombatantGroup
    const combat = this.viewed;
    if (context.control || !combat?.combatant?.group) { return; }
    const isPlayerTurn = combat.combatant.group.isOwner;
    const canControl = combat.turn?.between(1, combat.turns.length - 2)
      ? combat.canUserModify(game.user, "update", { turn: 0 })
      : combat.canUserModify(game.user, "update", { round: 0 });
    context.control = isPlayerTurn && canControl;
  }

  /**
   * @inheritDoc
   * @version 371
   */
  async _prepareTrackerContext(context, _options) {
    const combat = this.viewed;
    if (!combat) { return; }
    const turns = context.turns = [];
    const rows = [];
    for (const [i, holder] of combat.turns.entries()) {
      const group = holder.group;
      const members = [];
      for (const member of holder.turnMembers) {
        if (member.visible) { members.push(await this._prepareTurnContext(combat, member, i)); }
      }
      rows.push(...members);
      if (!group) {
        turns.push(...members);
        continue;
      }
      if (!members.length) { continue; }
      const rollerId = group.isOwner ? group.system.turnHolder?.id : null;
      // Players see a CombatantGroup with only one visible member as a standalone Combatant
      if (members.length === 1 && !game.user.isGM) {
        turns.push(Object.assign(members[0], { icon: null, locked: false, rollerId }));
        continue;
      }
      // A CombatantGroup is only defeated once its turn holder is
      const defeated = holder.isDefeated;
      turns.push({
        css: toClass([
          i === combat.turn && "active",
          group.hidden && "hide",
          defeated && "defeated",
          this.#groupControlClass(group),
        ]),
        group: {
          color: group.system.color,
          defeated,
          hidden: group.hidden,
          icon: { css: makeIconClass(group.system.metadata.icon, "text"), tooltip: group.typeLabel },
          id: group.id,
          img: group.img,
          initiative: group.initiative,
          isOwner: group.members.every(m => m.isOwner),
          name: group.name,
          rollerId,
          uuid: group.uuid,
        },
        members,
      });
      rows.push(turns.at(-1).group);
    }
    const hasDecimals = rows.some(t => Number.isFinite(t.initiative) && !Number.isInteger(t.initiative));
    const precision = CONFIG.Combat.initiative.decimals;
    for (const t of rows) {
      if (Number.isFinite(t.initiative)) { t.initiative = t.initiative.toFixed(hasDecimals ? precision : 0); }
    }
    context.hasDecimals = hasDecimals;
  }

  /** @inheritDoc */
  async _prepareTurnContext(combat, combatant, index) {
    const turn = await super._prepareTurnContext(combat, combatant, index);
    const hasReaction = Boolean(combatant.system.reactions);
    // CombatantGroup initiative is handled by the group header
    const locked = Boolean(combatant.group);
    return Object.assign(turn, {
      color: combatant.system.color,
      css: toClass([turn.css, combatant.token?.object?.controlled && "controlled"]),
      icon: combatant.isCommander
        ? { css: makeIconClass(TERIOCK.DISPLAY.icons.manifest.combat.commander, "text"), tooltip: combatant.typeLabel }
        : null,
      locked,
      reaction: combatant.permission >= CONST.DOCUMENT_OWNERSHIP_LEVELS.OBSERVER
        ? {
          css: toClass([
            makeIconClass(TERIOCK.DISPLAY.icons.manifest.ui[hasReaction ? "on" : "off"], "button"),
            hasReaction && "active",
          ]),
          disabled: !combatant.isOwner,
        }
        : null,
      rollerId: combatant.isOwner && !locked ? combatant.id : null,
      uuid: combatant.uuid,
    });
  }

  /**
   * Mark a controlled/uncontrolled Combatant and its CombatantGroup.
   * @param {TeriockCombatant} combatant
   * @param {boolean} controlled
   * @category Groups
   */
  markCombatantControlled(combatant, controlled) {
    const group = combatant.group;
    const groupClass = group ? this.#groupControlClass(group) : null;
    const groupSelector = `[data-group-id="${group?.id}"]`;
    for (const tracker of [this.element, this.popout?.rendered ? this.popout.element : null].filter(Boolean)) {
      const row = tracker.querySelector(`.combatant[data-combatant-id="${combatant.id}"]`);
      row?.classList.toggle("controlled", controlled);
      if (!group) { continue; }
      for (const el of tracker.querySelectorAll(`${groupSelector}, ${groupSelector} > .combatant-group-row`)) {
        el.classList.remove("controlled", "partially-controlled");
        if (groupClass) { el.classList.add(groupClass); }
      }
    }
  }

  /**
   * Toggle targeting the tokens of the hovered CombatantGroup.
   * @param {boolean} releaseOthers
   * @returns {boolean} Whether there was a hovered CombatantGroup to target.
   * @category Groups
   */
  targetHoveredGroup(releaseOthers) {
    const tokens = this.hoveredTokens;
    if (!tokens.length || !canvas.tokens?.active) { return false; }
    const mode = tokens.every(t => t.isTargeted) ? "release" : releaseOthers ? "replace" : "acquire";
    canvas.tokens.setTargets(tokens.map(t => t.id), { mode });
    return true;
  }
}

/**
 * Expand newly created CombatantGroups in the tracker.
 * @param {TeriockCombatantGroup} group
 * @see {@link hookEvents.createDocument}
 * @category Groups
 */
function expandCreatedGroup(group) {
  for (const app of [ui.combat, ui.combat.popout].filter(a => a?.rendered)) {
    game.teriock.collapsibles.toggle(app, `group-${group.id}`, { collapsed: false });
  }
}
Hooks.on("createCombatantGroup", expandCreatedGroup);

/**
 * @param {TeriockToken} token
 * @param {boolean} controlled
 * @see {@link hookEvents.controlObject}
 * @category Groups
 */
function markCombatantsControlled(token, controlled) {
  for (const combatant of ui.combat?.viewed?.getCombatantsByToken(token.document) ?? []) {
    ui.combat.markCombatantControlled(combatant, controlled);
  }
}
Hooks.on("controlToken", markCombatantsControlled);
