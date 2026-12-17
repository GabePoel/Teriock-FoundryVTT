import { makeIconClass } from "../../utils/_module.mjs";
import BaseMenu from "./base-menu.mjs";

/**
 * Build the application for a settings menu.
 * @param {string} key
 * @param {Teriock.Settings.MenuEntry} menu
 * @returns {typeof BaseMenu}
 */
export default function MenuFactory(key, menu) {
  const groups = Object.entries(menu.groups);
  const tabbed = groups.length > 1;
  const visible = group => game.user.isGM || Object.values(group.settings).some(s => s.scope !== "world");
  const template = tabbed ? "teriock/menus/tabbed-menu" : "teriock/menus/base-menu";
  return class SettingsMenu extends (menu.applicationClass ?? BaseMenu) {
    /** @inheritDoc */
    static DEFAULT_OPTIONS = { window: { icon: makeIconClass(menu.icon, "title"), title: menu.title } };

    /** @inheritDoc */
    static PARTS = {
      ...(tabbed ? { tabs: { template: "templates/generic/tab-navigation.hbs" } } : {}),
      ...Object.fromEntries(
        groups.map(([id, group]) => [id, { ...BaseMenu.PARTS.general, template: group.template ?? template }]),
      ),
      footer: BaseMenu.PARTS.footer,
    };

    /** @inheritDoc */
    static SETTINGS_MENU = { hint: menu.hint, key: `${key}Config`, label: menu.label, restricted: menu.restricted };

    /** @inheritDoc */
    static TABS = tabbed
      ? {
        primary: {
          initial: groups[0][0],
          tabs: groups.map(([id, group]) => ({ icon: makeIconClass(group.icon, "solid"), id, label: group.label })),
        },
      }
      : {};

    /** @inheritDoc */
    _configureRenderParts(options) {
      const parts = super._configureRenderParts(options);
      for (const [id, group] of groups) { if (!visible(group)) { delete parts[id]; } }
      return parts;
    }

    /** @inheritDoc */
    _getTabsConfig(group) {
      const config = super._getTabsConfig(group);
      if (!config) { return config; }
      const tabs = config.tabs.filter(t => visible(menu.groups[t.id]));
      return { ...config, initial: tabs[0]?.id, tabs };
    }

    /** @inheritDoc */
    async _preparePartContext(partId, context, options) {
      context = await super._preparePartContext(partId, context, options);
      if (tabbed) { context.tabClasses = "top-tabs"; }
      const group = menu.groups[partId];
      if (!group || group.template) { return context; }
      context.fields = this.createSettingFields(group.settings);
      return context;
    }
  };
}
