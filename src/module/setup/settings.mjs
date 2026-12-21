import { CompendiumPriorityMenu, MenuFactory } from "../applications/menus/_module.mjs";
import { PlayableActorSheet } from "../applications/sheets/actor-sheets/_module.mjs";
import { ExtendedSetField, IdentifierField, UnitField } from "../data/fields/_module.mjs";
import { terrainsField, tradecraftsField } from "../data/fields/tools/builders.mjs";
import { userSettingsModels } from "../data/models/settings-models/_module.mjs";
import { TimeUnitModel, UnlimitedTimeUnitModel } from "../data/models/unit-models/_module.mjs";
import * as documents from "../documents/_module.mjs";
import { objectMap, renderApplications } from "../utils/_module.mjs";

const { fields } = foundry.data;

/**
 * @import { StringFieldOptions } from "@common/data/_types.mjs";
 */

/**
 * A field to select a message mode.
 * @param {StringFieldOptions} [options]
 * @returns {StringField}
 */
function messageModeField(options = {}) {
  return new fields.StringField({
    blank: true,
    choices: objectMap(CONFIG.ChatMessage.modes, (c) => c.label, { none: true }),
    initial: null,
    nullable: true,
    ...options,
  });
}

/**
 * Every system setting.
 * @returns {Record<string, Teriock.Settings.MenuEntry>}
 */
function getMenuSettings() {
  return {
    alternateRules: {
      groups: {
        armor: {
          icon: TERIOCK.DISPLAY.icons.manifest.target.armor,
          settings: {
            armorSuppressesRanks: { default: false, requiresReload: true, scope: "world", type: Boolean },
            armorWeakensRanks: { default: false, requiresReload: true, scope: "world", type: Boolean },
          },
        },
        cone: {
          icon: TERIOCK.DISPLAY.icons.manifest.delivery.cone,
          settings: {
            defaultConeAngle: {
              scope: "world",
              type: new fields.AngleField({ initial: 60, units: "MEASUREMENT.Degrees" }),
            },
            defaultDragonBreathAngle: {
              scope: "world",
              type: new fields.AngleField({ initial: 60, units: "MEASUREMENT.Degrees" }),
            },
          },
        },
        deathBag: {
          icon: TERIOCK.DISPLAY.icons.manifest.execution.deathBag,
          settings: {
            deathBagStoneColors: {
              inputType: "checkboxes",
              scope: "world",
              type: new fields.SetField(new fields.StringField({ choices: TERIOCK.CONFIG.deathBag.stones }), {
                initial: Object.keys(TERIOCK.CONFIG.deathBag.stones).filter(k =>
                  TERIOCK.CONFIG.deathBag.stones[k].initial
                ),
              }),
            },
          },
        },
        keyword: {
          icon: TERIOCK.DISPLAY.icons.manifest.document.keyword,
          settings: {
            /** @category Boosting */
            numericalBoostsAndDeboosts: { default: false, scope: "world", type: Boolean },
            /** @category Boosting */
            randomBoostedTypes: { default: false, scope: "world", type: Boolean },
          },
        },
        resting: {
          icon: TERIOCK.DISPLAY.icons.manifest.execution.longRest,
          settings: {
            longRestTime: { scope: "world", type: new UnitField(TimeUnitModel, { initial: { raw: 8, unit: "hour" } }) },
            shortRestTime: {
              scope: "world",
              type: new UnitField(TimeUnitModel, { initial: { raw: 1, unit: "hour" } }),
            },
          },
        },
      },
      icon: TERIOCK.DISPLAY.icons.manifest.settings.alternateRules,
    },
    compendiumPriority: {
      applicationClass: CompendiumPriorityMenu,
      groups: {
        identifierSources: {
          settings: {
            identifierSourcePriority: {
              requiresReload: true,
              scope: "world",
              type: new fields.TypedObjectField(new fields.NumberField(), {
                expandKeys: false,
                initial: {
                  "teriock.abilities": 12,
                  "teriock.bodyParts": 10,
                  "teriock.classes": 8,
                  "teriock.creatures": 6,
                  "teriock.equipment": 9,
                  "teriock.magicItems": 1,
                  "teriock.powers": 2,
                  "teriock.properties": 11,
                  "teriock.rules": 13,
                  "teriock.species": 7,
                  "teriock.templateEffects": 5,
                  "teriock.templateItems": 4,
                  "teriock.templateJournals": 3,
                },
              }),
            },
          },
          template: "teriock/menus/compendium-priority-menu",
        },
      },
      icon: TERIOCK.DISPLAY.icons.manifest.ui.compendium,
    },
    dialog: {
      groups: {
        general: {
          settings: {
            confirmStatDiceRerolls: { default: true, scope: "user", type: Boolean },
            confirmSummonsAddToCombat: { default: true, scope: "user", type: Boolean },
            confirmSummonsAddToGroup: { default: true, scope: "user", type: Boolean },
            showHotbarDropDialog: { default: true, scope: "user", type: Boolean },
            showRollDialogs: { default: true, scope: "user", type: Boolean },
          },
        },
      },
      icon: TERIOCK.DISPLAY.icons.manifest.settings.dialog,
    },
    display: {
      groups: {
        chat: {
          icon: TERIOCK.DISPLAY.icons.manifest.ui.chat,
          settings: {
            autoPanelCollapseTime: {
              scope: "client",
              type: new UnitField(UnlimitedTimeUnitModel, { earth: true, initial: { raw: 5, unit: "minute" } }),
            },
            autoTriggerDeleteTime: {
              scope: "client",
              type: new UnitField(UnlimitedTimeUnitModel, { earth: true, initial: { raw: 5, unit: "minute" } }),
            },
            defaultPanelCollapseState: {
              choices: {
                auto: "TERIOCK.SETTINGS.defaultPanelCollapseState.choices.auto",
                closed: "TERIOCK.SETTINGS.defaultPanelCollapseState.choices.closed",
                open: "TERIOCK.SETTINGS.defaultPanelCollapseState.choices.open",
              },
              default: "auto",
              scope: "client",
              type: String,
            },
            deleteTriggerOnActivation: { default: false, scope: "client", type: Boolean },
            openPanelContextMenuEntry: { default: true, scope: "client", type: Boolean },
            styleDice: { default: true, scope: "client", type: Boolean },
          },
        },
        dragDrop: {
          icon: TERIOCK.DISPLAY.icons.manifest.ui.dragDrop,
          settings: {
            maximizeApplicationsOnDragEnter: { default: true, scope: "client", type: Boolean },
            minimizeApplicationsOnDragStart: { default: true, scope: "client", type: Boolean },
          },
        },
        sheets: {
          icon: TERIOCK.DISPLAY.icons.manifest.ui.sheet,
          settings: {
            defaultActorTab: {
              scope: "client",
              type: new fields.StringField({
                blank: false,
                initial: "tradecrafts",
                nullable: false,
                required: true,
                choices: () => {
                  const { labelPrefix, tabs } = PlayableActorSheet.TABS.primary;
                  return Object.fromEntries(tabs.map(({ id }) => [id, `${labelPrefix}.${id}`]));
                },
              }),
            },
            floatingTabs: {
              default: true,
              scope: "client",
              type: Boolean,
              onChange: value => document.body.classList.toggle("teriock-docked-tabs", !value),
            },
            highlightEditableValues: {
              default: true,
              scope: "client",
              type: Boolean,
              onChange: value => document.body.classList.toggle("teriock-no-editable-highlights", !value),
            },
            highlightModifiedValues: {
              default: true,
              scope: "client",
              type: Boolean,
              onChange: () => renderApplications(foundry.applications.api.DocumentSheetV2),
            },
            openConditionsAsJournalEntryPages: { default: true, scope: "user", type: Boolean },
            showInfoIcons: {
              default: true,
              scope: "client",
              type: Boolean,
              onChange: () => renderApplications(foundry.applications.api.DocumentSheetV2),
            },
            showUpdaterStates: {
              default: false,
              scope: "client",
              type: Boolean,
              onChange: () => renderApplications(foundry.applications.api.DocumentSheetV2),
            },
            unlockSheetsByDefault: { default: false, scope: "user", type: Boolean },
          },
        },
        tooltip: {
          icon: TERIOCK.DISPLAY.icons.manifest.ui.tooltip,
          settings: {
            compendiumTooltips: {
              default: true,
              scope: "client",
              type: Boolean,
              onChange: async () => {
                await renderApplications(foundry.applications.sidebar.apps.Compendium);
                game.tooltip.reactivate();
              },
            },
            contentLinkTooltips: {
              default: true,
              scope: "client",
              type: Boolean,
              onChange: async () => {
                await renderApplications(foundry.applications.api.ApplicationV2);
                game.tooltip.reactivate();
              },
            },
            documentTooltips: {
              columns: 2,
              inputType: "checkboxes",
              scope: "client",
              type: new fields.SetField(
                new fields.StringField({
                  choices: Object.fromEntries(
                    Object.values(documents).filter((d) =>
                      foundry.utils.isSubclass(d, foundry.abstract.Document) && d.documentMetadata?.tooltip
                    ).map(d => d.documentName).map(n => [n, `DOCUMENT.${n}`]),
                  ),
                }),
                {
                  initial: Object.values(documents).filter((d) =>
                    foundry.utils.isSubclass(d, foundry.abstract.Document) && d.documentMetadata?.tooltip
                  ).map(d => d.documentName),
                },
              ),
              onChange: async () => {
                await renderApplications(foundry.applications.api.ApplicationV2);
                game.tooltip.reactivate();
              },
            },
            sidebarTooltips: {
              default: true,
              scope: "client",
              type: Boolean,
              onChange: async () => {
                await renderApplications(foundry.applications.sidebar.AbstractSidebarTab);
                game.tooltip.reactivate();
              },
            },
          },
        },
      },
      icon: TERIOCK.DISPLAY.icons.manifest.settings.display,
    },
    /** @category Behavior */
    documentBehavior: {
      groups: Object.fromEntries(
        Object.entries(TERIOCK.CONFIG.documentBehavior.categories).map((
          [category, { icon, scope, settings }],
        ) => [category, {
          icon,
          settings: {
            [category]: { default: settings, requiresReload: true, scope, type: userSettingsModels[category] },
          },
        }]),
      ),
      icon: TERIOCK.DISPLAY.icons.manifest.settings.documentBehavior,
    },
    gameMasterControls: {
      groups: {
        general: {
          icon: TERIOCK.DISPLAY.icons.manifest.ui.settings,
          settings: {
            automaticTimeTriggers: {
              inputType: "checkboxes",
              scope: "world",
              type: new fields.SetField(
                new fields.StringField({
                  choices: () => {
                    const { automaticTimeTriggers, choices } = TERIOCK.CONFIG.trigger.time;
                    return Object.fromEntries(automaticTimeTriggers.map(t => [t, choices[t]]));
                  },
                }),
                { initial: TERIOCK.CONFIG.trigger.time.automaticTimeTriggers },
              ),
            },
            playerMacrosFolderName: { default: "Player Macros", scope: "world", type: String },
            preserveTargetRegions: { default: true, scope: "world", type: Boolean },
            sortNewPlayerMacros: { default: true, scope: "world", type: Boolean },
            triggerFireScope: {
              choices: {
                default: "TERIOCK.SETTINGS.triggerFireScope.choices.default",
                gm: "TERIOCK.SETTINGS.triggerFireScope.choices.gm",
                owners: "TERIOCK.SETTINGS.triggerFireScope.choices.owners",
              },
              default: "default",
              scope: "world",
              type: String,
            },
            triggerMessageMode: { scope: "world", type: messageModeField({ initial: "self" }) },
          },
        },
        permissions: {
          icon: TERIOCK.DISPLAY.icons.manifest.ui.permissions,
          settings: {
            openChatDocuments: { default: false, scope: "world", type: Boolean },
            openChatImages: { default: true, scope: "world", type: Boolean },
          },
        },
        secrets: {
          icon: TERIOCK.DISPLAY.icons.manifest.ui.secret,
          settings: {
            deathBagMessageMode: { scope: "world", type: messageModeField() },
            secretAttributes: {
              inputType: "checkboxes",
              scope: "world",
              type: new fields.SetField(new fields.StringField({ choices: TERIOCK.CONFIG.attribute })),
            },
            secretDocuments: { scope: "world", type: new ExtendedSetField(new IdentifierField()) },
            secretTradecrafts: {
              columns: 4,
              inputType: "checkboxes",
              scope: "world",
              stacked: true,
              type: tradecraftsField(),
            },
            showPrivateTradecraftDiceRolls: { default: true, scope: "world", type: Boolean },
          },
        },
        system: {
          icon: TERIOCK.DISPLAY.icons.manifest.ui.system,
          settings: {
            sharedChanges: { default: true, requiresReload: true, scope: "world", type: Boolean },
            trackSustainedConsequences: { default: true, requiresReload: true, scope: "world", type: Boolean },
          },
        },

        developer: {
          icon: TERIOCK.DISPLAY.icons.manifest.ui.developer,
          settings: {
            developerMode: {
              default: false,
              scope: "world",
              type: Boolean,
              onChange: () => {
                game.packs.initializeTree();
                ui.compendium.render();
              },
            },
            dontDropUuidsInTables: { default: false, scope: "world", type: Boolean },
            searchDeveloperPacks: { default: false, scope: "client", type: Boolean },
            showHiddenSubpages: {
              default: false,
              scope: "client",
              type: Boolean,
              onChange: () => renderApplications(teriock.applications.sheets.TeriockJournalEntrySheet),
            },
          },
        },
      },
      icon: TERIOCK.DISPLAY.icons.manifest.settings.gameMasterControls,
      restricted: true,
    },
    tips: {
      groups: {
        error: {
          icon: TERIOCK.DISPLAY.icons.manifest.ui.error,
          settings: {
            hiddenErrorMessages: {
              columns: 2,
              inputType: "checkboxes",
              scope: "client",
              stacked: true,
              type: new fields.SetField(new fields.StringField({ choices: TERIOCK.CONFIG.tip.error })),
              onChange: () => renderApplications(foundry.applications.api.DocumentSheetV2),
            },
            showErrorTipsOnSheets: {
              default: true,
              scope: "client",
              type: Boolean,
              onChange: () => renderApplications(foundry.applications.api.DocumentSheetV2),
            },
            showErrorTipsOnTooltips: {
              default: true,
              scope: "client",
              type: Boolean,
              onChange: () => game.tooltip.reactivate(),
            },
          },
        },
        suppression: {
          icon: TERIOCK.DISPLAY.icons.manifest.ui.suppression,
          settings: {
            hiddenSuppressionMessages: {
              columns: 3,
              inputType: "checkboxes",
              scope: "client",
              stacked: true,
              type: new fields.SetField(new fields.StringField({ choices: TERIOCK.CONFIG.tip.suppression })),
              onChange: () => renderApplications(foundry.applications.api.DocumentSheetV2),
            },
            hiddenSuppressionMessageTypes: {
              columns: 5,
              inputType: "checkboxes",
              scope: "client",
              stacked: true,
              type: new fields.SetField(new fields.StringField({ choices: childTypeChoices })),
              onChange: () => renderApplications(foundry.applications.api.DocumentSheetV2),
            },
            showSuppressionTipsOnSheets: {
              default: true,
              scope: "client",
              type: Boolean,
              onChange: () => renderApplications(foundry.applications.api.DocumentSheetV2),
            },
            showSuppressionTipsOnTooltips: {
              default: true,
              scope: "client",
              type: Boolean,
              onChange: () => game.tooltip.reactivate(),
            },
          },
        },
      },
      icon: TERIOCK.DISPLAY.icons.manifest.settings.tips,
    },
  };
}

/**
 * Labels for effect and item types.
 * @returns {Record<string, string>}
 */
function childTypeChoices() {
  return Object.fromEntries(
    ["ActiveEffect", "Item"].flatMap(d => Object.keys(CONFIG[d].dataModels).map(k => [k, CONFIG[d].typeLabels[k]])),
  );
}

/**
 * Localize a menu entry.
 * @param {string} menuKey
 * @param {Teriock.Settings.MenuEntry} menuEntry
 */
function localizeSettingMenuEntry(menuKey, menuEntry) {
  const path = `TERIOCK.SETTINGS.MENUS.${menuKey.capitalize()}`;
  menuEntry.hint ??= `${path}.hint`;
  menuEntry.label ??= `${path}.label`;
  menuEntry.title ??= `${path}.name`;
  const settingEntries = [];
  for (const [groupKey, groupEntry] of Object.entries(menuEntry.groups)) {
    groupEntry.label ??= `TERIOCK.SETTINGS.SECTIONS.${groupKey}`;
    for (const [settingKey, settingEntry] of Object.entries(groupEntry.settings)) {
      settingEntry.name ??= `TERIOCK.SETTINGS.${settingKey}.name`;
      settingEntry.hint ??= `TERIOCK.SETTINGS.${settingKey}.hint`;
      settingEntries.push(settingEntry);
    }
  }
  menuEntry.restricted ??= settingEntries.every(d => d.scope === "world");
}

/**
 * Register all settings and setting menus.
 */
export function registerSettings() {
  for (const [menuKey, menuEntry] of Object.entries(getMenuSettings())) {
    localizeSettingMenuEntry(menuKey, menuEntry);
    const menuApplication = MenuFactory(menuKey, menuEntry);
    for (const groupEntry of Object.values(menuEntry.groups)) {
      for (const [settingKey, settingEntry] of Object.entries(groupEntry.settings)) {
        game.settings.register("teriock", settingKey, settingEntry);
      }
    }
    menuApplication.registerMenu();
  }
  const worldSettings = {
    relevantActors: {
      hint: "TERIOCK.SETTINGS.relevantActors.hint",
      type: new fields.SetField(new fields.ForeignDocumentField(foundry.documents.BaseActor, { idOnly: true })),
      onChange: () => ui.world?.render(),
    },
    terrains: {
      hint: "TERIOCK.SETTINGS.terrains.hint",
      type: terrainsField(),
      onChange: () => {
        ui.world?.render();
        const actors = new Set([...game.actors, ...(canvas.scene?.tokens.map(t => t.actor) ?? [])]);
        for (const actor of actors) {
          actor?.system.checkSurroundings?.();
        }
      },
    },
    worldEffects: { type: new fields.SetField(new fields.DocumentUUIDField()), onChange: () => ui.world?.render() },
  };
  for (const [key, config] of Object.entries(worldSettings)) {
    game.settings.register("teriock", key, {
      config: false,
      name: `TERIOCK.SETTINGS.${key}.name`,
      scope: "world",
      ...config,
    });
  }
}
