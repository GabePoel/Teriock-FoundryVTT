const { DragDrop, TextEditor } = foundry.applications.ux;

/**
 * @import { CompendiumDirectory } from "@client/applications/sidebar/tabs/_module.mjs";
 */

/** @inheritDoc */
export default class TeriockDragDrop extends DragDrop {
  /**
   * Applications the current drag is inside, so they can be cleaned up when a drag ends without a drop or leave event
   * ever reaching them.
   * @type {Set<DragDropApplication>}
   */
  static #enteredApplications = new Set();

  /** @type {DragEvent|null} */
  static #initializedEvent = null;

  /** @type {Teriock.Application.DragDropPayload<TeriockActiveEffect|TeriockActor|TeriockItem>|null} */
  static #payload = null;

  /**
   * Cleanup for any drag initialized via {@link initializeDragEvent}.
   * @param {DragEvent} event
   * @todo Move to {@link DragDrop._handleDragEnd} when core fixes event binding in {@link CompendiumDirectory._onRender}.
   */
  static #onDragEnd(event) {
    TeriockDragDrop.dragStartApplication?._onDragEnd(event);
    // No drop happened anywhere, so let the application the point the released happened try to explain it.
    if (event.dataTransfer.dropEffect === "none") {
      const element = document.elementFromPoint(event.clientX, event.clientY);
      const application = foundry.applications.instances.get(element?.closest?.(".application")?.id);
      application?._onDropRejected?.(event);
    }
    for (const application of TeriockDragDrop.#enteredApplications) {
      TeriockDragDrop.leaveApplication(application, event);
    }
    TeriockDragDrop.#enteredApplications.clear();
    TeriockDragDrop.#payload = null;
    TeriockDragDrop.dragStartApplication = null;
  }

  /**
   * Set document drag data.
   * @param {DragEvent} event
   * @param {Teriock.Application.DropData} dragData
   * @param {TeriockDocument} document
   */
  static #setDocumentDragData(event, dragData, document) {
    if (document?.documentMetadata?.identifier.track) { dragData.identifier ??= document.identifier; }
    TeriockDragDrop.#payload.document ??= document;
    TeriockDragDrop.#payload.identifier = dragData.identifier;
    event.dataTransfer.setData("text/plain", JSON.stringify(dragData));
  }

  /** @type {DragDropApplication|null} */
  static dragStartApplication = null;

  /**
   * The payload of the drag currently in progress.
   * @returns {Teriock.Application.DragDropPayload<TeriockActiveEffect|TeriockActor|TeriockItem>|null}
   */
  static get payload() {
    return TeriockDragDrop.#payload;
  }

  /**
   * Register an application as being entered;
   * @param {DragDropApplication} application
   * @param {DragEvent} event
   */
  static enterApplication(application, event) {
    TeriockDragDrop.#enteredApplications.add(application);
    application?._onDragEnterApplication?.(event);
  }

  /**
   * Ensure all the required drag event data is set. The drag data store is only writable while the dragstart event is
   * being dispatched, so this must be called synchronously from a dragstart handler.
   * @param {DragEvent} event
   */
  static initializeDragEvent(event) {
    TeriockDragDrop.#initializedEvent = event;
    window.addEventListener("dragend", TeriockDragDrop.#onDragEnd, { once: true });
    const dragData = TextEditor.implementation.getDragEventData(event);
    if (!dragData?.uuid) { return; }
    game.tooltip.deactivate();
    dragData.interactive ??= !game.keyboard.isModifierActive("CONTROL");
    TeriockDragDrop.#payload = dragData;
    const document = fromUuidSync(dragData.uuid, { strict: false });
    if (document) {
      TeriockDragDrop.#setDocumentDragData(event, dragData, document);
    } else {
      fromUuid(dragData.uuid).then(document => {
        if (!document) { return; }
        TeriockDragDrop.#setDocumentDragData(event, dragData, document);
      });
    }
  }

  /**
   * Register an application as being left;
   * @param {DragDropApplication} application
   * @param {DragEvent} event
   */
  static leaveApplication(application, event) {
    TeriockDragDrop.#enteredApplications.delete(application);
    application?._onDragLeaveApplication?.(event);
  }

  /**
   * Initialize payloads for drags that never pass through a bound TeriockDragDrop instance.
   */
  static registerGlobalDragHandler() {
    document.body.addEventListener("dragstart", (event) => {
      if (TeriockDragDrop.#initializedEvent === event) { return; }
      TeriockDragDrop.initializeDragEvent(event);
    });
  }

  /** @inheritDoc */
  _handleDragStart(event) {
    super._handleDragStart(event);
    TeriockDragDrop.initializeDragEvent(event);
  }
}
