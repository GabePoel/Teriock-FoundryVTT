const { TooltipManager } = foundry.helpers.interaction;

/** @inheritDoc */
export default class TeriockTooltipManager extends TooltipManager {
  /**
   * A custom CSS class which has different padding and other styling for rich document tooltips.
   * @type {string}
   */
  static RICH_TOOLTIP_CLASS = "teriock-rich-tooltip";

  /**
   * A selector for elements with rich tooltips. Their tooltip class and direction don't apply to elements within them.
   * @type {string}
   */
  static RICH_TOOLTIP_SELECTOR =
    `[data-tooltip-uuid], [data-tooltip-identifier], [data-tooltip-class~="${this.RICH_TOOLTIP_CLASS}"]`;

  /**
   * The HTML to display for a tooltip that's loading.
   * @type {string}
   */
  #loadingTooltipHTML;

  /**
   * Constrain a rich tooltip to the space below its current top so any content that expands doesn't go off screen.
   * @param {HTMLElement} tooltip
   */
  #constrainTooltip(tooltip) {
    const pad = this.constructor.TOOLTIP_MARGIN_PX;
    const { innerHeight } = tooltip.ownerDocument.defaultView;
    const top = tooltip.style.top ? parseFloat(tooltip.style.top) : tooltip.getBoundingClientRect().top;
    if (!Number.isFinite(top)) { return; }
    tooltip.style.setProperty("--tooltip-available-height", `${Math.max(0, innerHeight - top - pad)}px`);
    tooltip.style.overflowY = "auto";
  }

  /**
   * Fetch a rich tooltip.
   * @param {HTMLElement} element
   */
  async #fetchRichTooltip(element) {
    const uuid = element.dataset.tooltipUuid || game.teriock.identifiers.get(element.dataset.tooltipIdentifier);
    if (!this.#validateUuid(uuid)) { return; }
    const application = foundry.applications.instances.get(element.closest(".application")?.id);
    const doc = await (application?.document?.fetchFromUuid?.(uuid) ?? fromUuid(uuid));
    const html = doc?.isViewer ? await doc.toTooltip?.() : null;
    if (html) { element.dataset.tooltipHtml = html; }
    else {
      delete element.dataset.tooltipClass;
      delete element.dataset.tooltipHtml;
    }
    element.dataset.tooltipFetched = "true";
    if (element === this.element) { this.activate(element); }
  }

  /**
   * Prepare tooltips to be fetched.
   * @param {PointerEvent} event
   */
  #onActivateRich(event) {
    /** @type {HTMLElement} */
    const element = event.target;
    if ((element.dataset.tooltipUuid || element.dataset.tooltipIdentifier) && !element.dataset.tooltipFetched) {
      const uuid = element.dataset.tooltipUuid || game.teriock.identifiers.get(element.dataset.tooltipIdentifier);
      if (!this.#validateUuid(uuid)) { return; }
      const tooltipClass = [element.dataset.tooltipClass];
      tooltipClass.push(TeriockTooltipManager.RICH_TOOLTIP_CLASS);
      element.dataset.tooltipClass = teriock.utils.toClass(tooltipClass);
      element.dataset.tooltipHtml = this.#loadingTooltipHTML;
      this.#fetchRichTooltip(element);
    }
  }

  /**
   * Toggle collapsible sections inside rich tooltips.
   * @param {PointerEvent} event
   */
  #onToggleCollapse(event) {
    const target = event.target?.closest?.(
      `.${TeriockTooltipManager.RICH_TOOLTIP_CLASS} [data-action='toggleCollapse']:not(.teriock-panel-header)`,
    );
    if (!target) { return; }
    const collapsible = target.closest(".collapsible[data-collapsible-id]");
    if (!collapsible) { return; }
    event.preventDefault();
    event.stopPropagation();
    const tooltip = target.closest(`.${TeriockTooltipManager.RICH_TOOLTIP_CLASS}`);
    if (tooltip && collapsible.classList.contains("collapsed")) { this.#constrainTooltip(tooltip); }
    collapsible.classList.toggle("collapsed");
  }

  /**
   * Synchronize the Elder Sorcery spinner animation.
   * @param {HTMLElement} element
   */
  #synchronizeSpinner(element) {
    element?.querySelectorAll(".overlay").forEach(el => {
      el.getAnimations({ subtree: true }).forEach(a => a.startTime = 0);
    });
  }

  /**
   * Check if a UUID can have a rich tooltip. Only certain documents allow them.
   * @param {UUID<TeriockDocument>} uuid
   * @returns {boolean}
   */
  #validateUuid(uuid) {
    if (!uuid) { return false; }
    const type = foundry.utils.parseUuid(uuid)?.type;
    const documentName = { Affinity: "JournalEntryPage", TrackedCondition: "ActiveEffect" }[type] ?? type;
    return game.settings.get("teriock", "documentTooltips").has(documentName);
  }

  /** @inheritDoc */
  _setAnchor(direction) {
    const DIRECTIONS = TeriockTooltipManager.TOOLTIP_DIRECTIONS;
    if ((this.element.dataset.tooltipClass ?? "").includes(TeriockTooltipManager.RICH_TOOLTIP_CLASS)) {
      if (![DIRECTIONS.LEFT, DIRECTIONS.RIGHT].includes(direction)) { direction = DIRECTIONS.RIGHT; }
      const rect = this.element.getBoundingClientRect();
      const leftSpace = rect.left;
      const rightSpace = window.innerWidth - rect.right;
      const width = this.tooltip.offsetWidth + 2 * TeriockTooltipManager.TOOLTIP_MARGIN_PX;
      if (direction === DIRECTIONS.LEFT && leftSpace < width) {
        direction = DIRECTIONS.RIGHT;
      } else if (direction === DIRECTIONS.RIGHT && rightSpace < width) {
        direction = DIRECTIONS.LEFT;
      }
    }
    super._setAnchor(direction);
  }

  /** @inheritDoc */
  activate(element, options = {}) {
    const classSource = element.closest("[data-tooltip-class]");
    if (classSource !== element && classSource?.matches(TeriockTooltipManager.RICH_TOOLTIP_SELECTOR)) {
      options = { cssClass: "", ...options };
    }
    const directionSource = element.closest("[data-tooltip-direction]");
    if (directionSource !== element && directionSource?.matches(TeriockTooltipManager.RICH_TOOLTIP_SELECTOR)) {
      options = { direction: "", ...options };
    }
    super.activate(element, options);
    this.#synchronizeSpinner(this.tooltip);
  }

  /** @inheritDoc */
  activateListeners(document, { _deprecated = false } = {}) {
    document ??= window.document;
    document.body.addEventListener("pointerenter", this.#onActivateRich.bind(this), { capture: true, passive: true });
    document.body.addEventListener("click", this.#onToggleCollapse.bind(this), { capture: true });
    super.activateListeners(document, { _deprecated });
  }

  /**
   * Initialize the loading tooltip.
   * @returns {Promise<void>}
   */
  async initializeLoadingTooltip() {
    await game.teriock.templatesReady;
    const loadingPanel = new teriock.data.pseudoDocuments.Panel(TERIOCK.DISPLAY.panels.common.loading);
    this.#loadingTooltipHTML = await loadingPanel.renderHTML();
  }

  /** @inheritDoc */
  lockTooltip() {
    const clone = super.lockTooltip();
    this.#synchronizeSpinner(clone);
    return clone;
  }

  /**
   * Reactivate the tooltip.
   * @param options
   */
  reactivate(options = {}) {
    if (this.element) { this.activate(this.element, options); }
  }
}
