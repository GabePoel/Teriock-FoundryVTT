// This defines the `TERIOCK` global so it must be imported before any other module. Documents come next since the
// data barrels import each other in a cycle that only resolves when documents load first. Keep everything else sorted.
/* eslint-disable perfectionist/sort-imports */
import * as TERIOCK from "./static/_module.mjs";
import * as documents from "./documents/_module.mjs";

import { default as templates } from "../json/templates.json" with { type: "json" };
import * as applications from "./applications/_module.mjs";
import * as canvas from "./canvas/_module.mjs";
import * as data from "./data/_module.mjs";
import * as dice from "./dice/_module.mjs";
import * as executions from "./executions/_module.mjs";
import * as helpers from "./helpers/_module.mjs";
import * as setup from "./setup/_module.mjs";
import * as utils from "./utils/_module.mjs";

// Register Global References
// ==========================

Object.assign(globalThis, {
  teriock: {
    applications,
    canvas,
    data,
    dice,
    documents,
    executions,
    fromIdentifier: utils.fromIdentifier,
    fromIdentifierSync: utils.fromIdentifierSync,
    helpers,
    utils,
  },
});

foundry.helpers.Hooks.once("init", function() {
  Hooks.callAll("teriock.init");

  // Register Game Shortcuts
  // =======================

  Object.defineProperty(game, "teriock", { enumerable: true, value: new helpers.TeriockManager() });

  // Configure Time Constants
  // ========================

  CONFIG.time.formatters.date = utils.formatDate;
  CONFIG.time.roundTime = 5;
  CONFIG.time.worldCalendarConfig = TERIOCK.CONFIG.calendar;

  // Configure Status Effects
  // ========================

  Object.assign(CONFIG.specialStatusEffects, {
    ANOSMATIC: "anosmatic",
    BLIND: "blind",
    DEAD: "dead",
    DEAF: "deaf",
    DEFEATED: "down",
    ETHEREAL: "ethereal",
    HIDDEN: "hidden",
  });
  for (const k of Object.keys(CONFIG.statusEffects)) { delete CONFIG.statusEffects[k]; }
  Object.assign(CONFIG.statusEffects, {
    ...TERIOCK.STATUSES.conditions,
    ...TERIOCK.STATUSES.cover,
    ...TERIOCK.STATUSES.hacks,
  });

  // Configure UI and UX Components
  // ==============================

  CONFIG.ui.actors = applications.sidebar.tabs.TeriockActorDirectory;
  CONFIG.ui.chat = applications.sidebar.tabs.TeriockChatLog;
  CONFIG.ui.combat = applications.sidebar.tabs.TeriockCombatTracker;
  CONFIG.ui.compendium = applications.sidebar.tabs.TeriockCompendiumDirectory;
  CONFIG.ui.hotbar = applications.ui.TeriockHotbar;
  CONFIG.ui.items = applications.sidebar.tabs.TeriockItemDirectory;
  CONFIG.ui.notifications = applications.ui.TeriockNotifications;
  CONFIG.ui.pause = applications.ui.TeriockGamePause;
  CONFIG.ui.sidebar = applications.sidebar.TeriockSidebar;
  CONFIG.ui.tables = applications.sidebar.tabs.TeriockRollTableDirectory;
  CONFIG.ui.world = applications.sidebar.tabs.TeriockWorldTab;

  CONFIG.ux.Autocomplete = applications.ux.TeriockAutocomplete;
  CONFIG.ux.ContextMenu = applications.ux.TeriockContextMenu;
  CONFIG.ux.DragDrop = applications.ux.TeriockDragDrop;
  CONFIG.ux.TextEditor = applications.ux.TeriockTextEditor;
  CONFIG.ux.TooltipManager = helpers.interaction.TeriockTooltipManager;

  applications.ux.enrichment.registerEnrichers();
  applications.ux.inserts.registerInserts();

  // Define Fonts
  // ------------

  const fontPath = (s) => `${utils.systemPath(`assets/fonts/${s}`)}`;

  Object.assign(CONFIG.fontDefinitions, {
    "Alegreya SC": {
      editor: true,
      fonts: [
        { style: "normal", urls: [fontPath("alegreya-sc/AlegreyaSC-Regular.ttf")], weight: "400" },
        { style: "normal", urls: [fontPath("alegreya-sc/AlegreyaSC-Medium.ttf")], weight: "500" },
        { style: "normal", urls: [fontPath("alegreya-sc/AlegreyaSC-Bold.ttf")], weight: "700" },
        { style: "normal", urls: [fontPath("alegreya-sc/AlegreyaSC-ExtraBold.ttf")], weight: "800" },
        { style: "normal", urls: [fontPath("alegreya-sc/AlegreyaSC-Black.ttf")], weight: "900" },
        { style: "italic", urls: [fontPath("alegreya-sc/AlegreyaSC-Italic.ttf")], weight: "400" },
        { style: "italic", urls: [fontPath("alegreya-sc/AlegreyaSC-MediumItalic.ttf")], weight: "500" },
        { style: "italic", urls: [fontPath("alegreya-sc/AlegreyaSC-BoldItalic.ttf")], weight: "700" },
        { style: "italic", urls: [fontPath("alegreya-sc/AlegreyaSC-ExtraBoldItalic.ttf")], weight: "800" },
        { style: "italic", urls: [fontPath("alegreya-sc/AlegreyaSC-BlackItalic.ttf")], weight: "900" },
      ],
    },
    Augusta: { editor: true, fonts: [{ urls: [fontPath("augusta/Augusta.ttf")] }] },
    "Augusta Shadow": { editor: false, fonts: [{ urls: [fontPath("augusta-shadow/Augusta-Shadow.ttf")] }] },
    Quintessential: {
      editor: true,
      fonts: [{ style: "normal", urls: [fontPath("quintessential/Quintessential-Regular.ttf")], weight: "400" }],
    },
    XmasTerpiece: { editor: true, fonts: [{ urls: [fontPath("xmas-terpiece/XmasTerpiece.ttf")] }] },
    XmasTerpieceSwashes: {
      editor: true,
      fonts: [{ urls: [fontPath("xmas-terpiece-swashes/XmasTerpieceSwashes.ttf")] }],
    },
  });

  // Configure Canvas
  // ================

  /** @category Perception */
  for (const key of Object.keys(CONFIG.Canvas.detectionModes)) {
    const id = CONFIG.Canvas.detectionModes[key]?.id;
    if (!["basicSight", "lightPerception"].includes(id)) { delete CONFIG.Canvas.detectionModes[key]; }
  }
  Object.assign(CONFIG.Canvas, {
    darknessSourceClass: canvas.sources.TeriockPointDarknessSource,
    detectionModes: { ...CONFIG.Canvas.detectionModes, ...canvas.perception.detectionModes },
    // Disposition colors match FanWar LARP jersey colors (mostly).
    dispositionColors: {
      // Yellow just looks like the most "selected" color IMO
      CONTROLLED: foundry.utils.Color.from(TERIOCK.DISPLAY.colors.palette.yellow),
      // Matches NPC jersey
      FRIENDLY: foundry.utils.Color.from(TERIOCK.DISPLAY.colors.palette.orange),
      // Matches baddie jersey
      HOSTILE: foundry.utils.Color.from(TERIOCK.DISPLAY.colors.palette.purple),
      // Brown feels inactive
      INACTIVE: foundry.utils.Color.from(TERIOCK.DISPLAY.colors.palette.brown),
      // Matches weather jersey
      NEUTRAL: foundry.utils.Color.from(TERIOCK.DISPLAY.colors.palette.blue),
      // Goodies don't have jerseys
      PARTY: foundry.utils.Color.from(TERIOCK.DISPLAY.colors.palette.green),
      // Matches unidentified items
      SECRET: foundry.utils.Color.from(TERIOCK.DISPLAY.colors.palette.grey),
    },
    lightSourceClass: canvas.sources.TeriockPointLightSource,
    visionModes: { ...CONFIG.Canvas.visionModes, ...canvas.perception.visionModes },
  });
  CONFIG.Canvas.layers.lighting.layerClass = canvas.layers.TeriockLightingLayer;
  CONFIG.Canvas.layers.regions.layerClass = canvas.layers.TeriockRegionLayer;
  CONFIG.Canvas.layers.tokens.layerClass = canvas.layers.TeriockTokenLayer;

  // Configure Documents
  // ===================

  // Assign Document and Collection Classes
  // --------------------------------------

  const registerSubtypes = (module, Base) => {
    for (const model of Object.values(module)) {
      if (foundry.utils.isSubclass(model, Base)) { model.registerModel?.(); }
    }
  };

  // Pseudo-Documents
  const pd = data.pseudoDocuments;
  registerSubtypes(pd.activations, pd.activations.abstract.BaseActivation);
  registerSubtypes(pd.activations.commands, pd.activations.abstract.BaseActivation);
  registerSubtypes(pd.advancements, pd.advancements.abstract.BaseAdvancement);
  registerSubtypes(pd.affinities.types, pd.affinities.abstract.BaseAffinity);
  registerSubtypes(pd.automations, pd.automations.abstract.BaseAutomation);
  registerSubtypes(pd.expirations, pd.expirations.abstract.BaseExpiration);

  /** @category Hierarchy */
  const hierarchyCompendiumIndexFields = ["system._sup"];

  // Active Effect
  CONFIG.ActiveEffect.changeTypes = TERIOCK.CONFIG.change.types;
  CONFIG.ActiveEffect.compendiumIndexFields = hierarchyCompendiumIndexFields;
  CONFIG.ActiveEffect.defaultType = "consequence";
  CONFIG.ActiveEffect.documentClass = documents.TeriockActiveEffect;
  CONFIG.ActiveEffect.expiryAction = "delete";
  CONFIG.ActiveEffect.phases = TERIOCK.CONFIG.change.phase;
  registerSubtypes(data.systems.effects, foundry.abstract.TypeDataModel);

  // Actor
  CONFIG.Actor.collection = documents.collections.TeriockActors;
  CONFIG.Actor.defaultType = "pc";
  CONFIG.Actor.documentClass = documents.TeriockActor;
  registerSubtypes(data.systems.actors, foundry.abstract.TypeDataModel);

  // Ambient Light
  CONFIG.AmbientLight.documentClass = documents.TeriockAmbientLightDocument;
  CONFIG.AmbientLight.objectClass = canvas.placeables.TeriockAmbientLight;

  // Card
  CONFIG.Card.documentClass = documents.TeriockCard;
  registerSubtypes(data.systems.cards, foundry.abstract.TypeDataModel);

  // Cards
  CONFIG.Cards.documentClass = documents.TeriockCards;

  // Chat Message
  CONFIG.ChatMessage.defaultType = "interactive";
  CONFIG.ChatMessage.documentClass = documents.TeriockChatMessage;
  CONFIG.ChatMessage.popoutClass = applications.sidebar.apps.TeriockChatPopout;
  CONFIG.ChatMessage.template = "teriock/ui/chat-message";
  registerSubtypes(data.systems.messages, foundry.abstract.TypeDataModel);

  // Combat
  CONFIG.Combat.documentClass = documents.TeriockCombat;
  CONFIG.Combat.initiative.decimals = 2;
  CONFIG.Combat.initiative.formula = data.models.InitiativeModifierModel.getFormula();

  // Combatant
  CONFIG.Combatant.documentClass = documents.TeriockCombatant;
  registerSubtypes(data.systems.combatants, foundry.abstract.TypeDataModel);

  // Combatant Group
  CONFIG.CombatantGroup.defaultType = "mob";
  CONFIG.CombatantGroup.documentClass = documents.TeriockCombatantGroup;
  registerSubtypes(data.systems.groups, foundry.abstract.TypeDataModel);

  // Folder
  CONFIG.Folder.documentClass = documents.TeriockFolder;

  // Item
  CONFIG.Item.collection = documents.collections.TeriockItems;
  CONFIG.Item.compendiumIndexFields = [
    ...hierarchyCompendiumIndexFields,
    "system.archetype",
    "system.class",
    "system.equipmentType",
    "system.import",
    "system.specialization",
  ];
  CONFIG.Item.defaultType = "equipment";
  CONFIG.Item.documentClass = documents.TeriockItem;
  registerSubtypes(data.systems.items, foundry.abstract.TypeDataModel);

  // Journal Entry
  CONFIG.JournalEntry.documentClass = documents.TeriockJournalEntry;

  // Journal Entry Category
  CONFIG.JournalEntryCategory.documentClass = documents.TeriockJournalEntryCategory;

  // Journal Entry Page
  CONFIG.JournalEntryPage.documentClass = documents.TeriockJournalEntryPage;
  registerSubtypes(data.systems.pages, foundry.abstract.TypeDataModel);

  // Level
  CONFIG.Level.documentClass = documents.TeriockLevel;

  // Macro
  CONFIG.Macro.documentClass = documents.TeriockMacro;

  // Region
  CONFIG.Region.documentClass = documents.TeriockRegionDocument;

  // Region Behavior
  CONFIG.RegionBehavior.documentClass = documents.TeriockRegionBehavior;
  registerSubtypes(data.systems.behaviors, foundry.abstract.TypeDataModel);

  // Roll Table
  CONFIG.RollTable.documentClass = documents.TeriockRollTable;

  // Scene
  CONFIG.Scene.documentClass = documents.TeriockScene;

  // Table Result
  CONFIG.TableResult.documentClass = documents.TeriockTableResult;

  // Token
  CONFIG.Token.documentClass = documents.TeriockTokenDocument;
  CONFIG.Token.hudClass = applications.hud.TeriockTokenHUD;
  CONFIG.Token.movement.defaultSpeed = 6;
  CONFIG.Token.movement.TerrainData = data.models.TeriockTerrainData;
  CONFIG.Token.objectClass = canvas.placeables.TeriockToken;
  CONFIG.Token.rulerClass = canvas.placeables.TeriockTokenRuler;
  for (const [action, config] of Object.entries(CONFIG.Token.movement.actions)) {
    config.getCostFunction = token => token.actor?.system.getMovementCostFunction(action) ?? (cost => cost);
  }

  // User
  CONFIG.User.collection = documents.collections.TeriockUsers;
  CONFIG.User.documentClass = documents.TeriockUser;

  // Configure Sheets
  // ----------------

  const rs = (doc, sheet, options = {}) => {
    const name = doc.documentName;
    const type = options.types ? `TYPES.${name}.${options.types[0]}` : `DOCUMENT.${name}`;
    foundry.applications.apps.DocumentSheetConfig.registerSheet(doc, "teriock", sheet, {
      makeDefault: true,
      label: () => _loc("TERIOCK.SHEETS.TypeSheet", { type: _loc(type) }),
      ...options,
    });
  };

  const d = documents;
  const s = applications.sheets;
  const sa = s.actor;
  const se = s.effect;
  const sp = s.page;
  const su = s.utility;

  // Active Effect
  rs(d.TeriockActiveEffect, se.AbilitySheet, { types: ["ability"] });
  rs(d.TeriockActiveEffect, se.ApplicableEffectSheet, {
    label: "TERIOCK.SHEETS.ApplicableEffect",
    types: ["imbuement", "insanity"],
  });
  rs(d.TeriockActiveEffect, se.ConditionSheet, { types: ["condition"] });
  rs(d.TeriockActiveEffect, se.DependeeSheet, { label: "TERIOCK.SHEETS.Dependee", types: ["consequence", "holiday"] });
  rs(d.TeriockActiveEffect, se.HackSheet, { types: ["hack"] });
  rs(d.TeriockActiveEffect, su.ChildSheet, {
    label: "TERIOCK.SHEETS.Child",
    types: ["attunement", "fluency", "property", "resource"],
  });
  rs(d.TeriockActiveEffect, su.PanelSheet, {
    label: "TERIOCK.SHEETS.Panel",
    makeDefault: false,
    types: d.TeriockActiveEffect.TYPES,
  });

  // Actor
  rs(d.TeriockActor, sa.EnvironmentSheet, { types: ["environment"] });
  rs(d.TeriockActor, sa.InventorySheet, { types: ["inventory"] });
  rs(d.TeriockActor, sa.PartySheet, { types: ["party"] });
  rs(d.TeriockActor, sa.PlayableActorSheet, { label: "TERIOCK.SHEETS.Playable", types: ["creature", "npc", "pc"] });
  rs(d.TeriockActor, su.PanelSheet, { label: "TERIOCK.SHEETS.Panel", makeDefault: false, types: d.TeriockActor.TYPES });

  // Ambient Light
  rs(d.TeriockAmbientLightDocument, s.TeriockAmbientLightConfig);

  // Combatant
  rs(d.TeriockCombatant, s.TeriockCombatantConfig);

  // Combatant Group
  rs(d.TeriockCombatantGroup, s.CombatantGroupConfig);

  // Item
  rs(d.TeriockItem, s.EquipmentSheet, { types: ["equipment"] });
  rs(d.TeriockItem, su.ChildSheet, {
    label: "TERIOCK.SHEETS.Child",
    types: d.TeriockItem.TYPES.filter(t => t !== "equipment"),
  });
  rs(d.TeriockItem, su.PanelSheet, { label: "TERIOCK.SHEETS.Panel", makeDefault: false, types: d.TeriockItem.TYPES });

  // Journal Entry
  rs(d.TeriockJournalEntry, s.TeriockJournalEntrySheet);

  // Journal Entry Page
  rs(d.TeriockJournalEntryPage, sp.RuleSheet, { types: ["rule"] });
  rs(d.TeriockJournalEntryPage, sp.ClassSheet, { types: ["class"] });
  rs(d.TeriockJournalEntryPage, sp.ClassSheet, { types: ["specialization"] });
  rs(d.TeriockJournalEntryPage, sp.BasePageSheet, { types: ["harm"] });
  rs(d.TeriockJournalEntryPage, sp.TableSheet, { types: ["table"] });

  // Level
  rs(d.TeriockLevel, s.TeriockLevelConfig);

  // Region
  rs(d.TeriockRegionDocument, s.TeriockRegionConfig);

  // Region Behavior
  rs(d.TeriockRegionBehavior, s.TeriockRegionBehaviorConfig);

  // Roll Table
  rs(d.TeriockRollTable, s.TeriockRollTableSheet);

  // Scene
  rs(d.TeriockScene, s.TeriockSceneConfig);

  // Table Result
  rs(d.TeriockTableResult, s.TeriockTableResultConfig);

  // Configure Dice
  // ==============

  CONFIG.Dice.rolls.length = 0;
  CONFIG.Dice.rolls.push(...[
    dice.rolls.BaseRoll,
    dice.rolls.ThresholdRoll,
    dice.rolls.CommandsRoll,
    dice.rolls.HarmRoll,
  ]);
  CONFIG.Dice.termTypes.FunctionTerm = dice.FunctionTerm;
  for (const category of Object.values(dice.functions)) {
    for (const [k, v] of Object.entries(category)) { CONFIG.Dice.functions[k] = v; }
  }

  // Configure Formula Editor
  // ========================

  Object.entries(TERIOCK.ROLL_CONTEXT).forEach(([k, v]) => {
    CONFIG.formulaEditor.contexts[k] = { labels: v };
  });

  // Configure Queries
  // =================

  /** @category Delegation */
  Object.assign(CONFIG.queries, helpers.queries);

  // Register Settings
  // =================

  setup.systemSettings.registerSettings();

  // Register Handlebars Templates
  // =============================

  game.teriock.templatesReady = foundry.applications.handlebars.loadTemplates(templates);
});

// Setup
// =====

foundry.helpers.Hooks.once("setup", function() {
  if (game.user.isGM) { CONFIG.Actor.defaultType = "npc"; }
  for (const pack of game.packs) { pack.applicationClass = applications.sidebar.apps.TeriockCompendium; }
});

// Localization and Config Sorting
// ===============================

Hooks.once("i18nInit", () => {
  for (const namespace of Object.values(teriock.executions)) {
    for (const v of Object.values(namespace)) {
      if (foundry.utils.isSubclass(v, teriock.executions.abstract.BaseExecution)) { v.preLocalize(); }
    }
  }
  helpers.localization.performPreLocalization(TERIOCK);
  applications.ux.inserts.addSectionHeadings();
  game.tooltip.initializeLoadingTooltip();
});

// Formula Editor Context
// ======================

Hooks.once("teriock.identifiersInit", () => {
  const rc = TERIOCK.ROLL_CONTEXT;
  const effectLabels = {
    ...rc.common,
    ...rc.ability,
    ...rc.attunement,
    ...rc.condition,
    ...rc.consequence,
    ...rc.cover,
    ...rc.fluency,
    ...rc.hack,
    ...rc.holiday,
    ...rc.imbuement,
    ...rc.insanity,
    ...rc.property,
    ...rc.resource,
  };
  const itemLabels = {
    ...rc.common,
    ...rc.archetype,
    ...rc.armament,
    ...rc.backstory,
    ...rc.blessing,
    ...rc.curse,
    ...rc.familiar,
    ...rc.mount,
    ...rc.pact,
    ...rc.power,
    ...rc.rank,
    ...rc.scar,
    ...rc.sorcery,
    ...rc.species,
  };
  const namespaced = (labels, prefix) =>
    Object.fromEntries(
      Object.entries(labels).map((
        [k, name],
      ) => [`${prefix}.${k}`, _loc(TERIOCK.CONST.ROLL_DATA_NAMESPACES[prefix], { name })]),
    );
  // Local qualifiers see a single candidate's local data
  Object.assign(rc.child, effectLabels, itemLabels);
  // Executions see the actor and the documents involved in the execution
  Object.assign(
    rc.execution,
    rc.actor,
    namespaced({ ...effectLabels, ...itemLabels }, "exec"),
    namespaced({ ...rc.common, ...rc.ability }, "ability"),
    namespaced({ ...rc.common, ...rc.armament }, "armament"),
    namespaced({ ...rc.common, ...rc.armament }, "ammunition"),
  );
  // Document formulas may run in an execution or against the document itself and its nearest effect and item
  Object.assign(
    rc.document,
    rc.execution,
    namespaced(effectLabels, "this.effect"),
    namespaced(itemLabels, "this.item"),
    namespaced({ ...effectLabels, ...itemLabels }, "this.doc"),
  );
  // Widget formulas may also run from a fired trigger
  Object.assign(rc.trigger, rc.document);
  // Message qualifiers see the execution that created the message
  Object.assign(rc.message, rc.execution);
});

// Final Steps
// ===========

Hooks.once("ready", () => {
  // Settings CSS Classes
  // --------------------
  document.body.classList.toggle(
    "teriock-no-editable-highlights",
    !game.settings.get("teriock", "highlightEditableValues"),
  );
  document.body.classList.toggle("teriock-docked-tabs", !game.settings.get("teriock", "floatingTabs"));

  // Registry Initialization
  // -----------------------
  game.teriock.initializeIdentifiers();

  // Hotbar Folders
  // --------------
  applications.ui.TeriockHotbar.syncFolders();

  // Global Listeners
  // ----------------
  /** @category Groups */
  applications.sidebar.tabs.TeriockCombatTracker.registerGroupTargeting();
  applications.ux.TeriockDragDrop.registerGlobalDragHandler();
});

// Looping Videos
// ==============

utils.observeLoopingVideos();
Hooks.on("openDetachedWindow", (_id, win) => utils.observeLoopingVideos(win));

// Register Handlebars Helpers
// ===========================

setup.registerHandlebarsHelpers();
