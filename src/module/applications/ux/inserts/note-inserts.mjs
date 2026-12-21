/** @type {ProseMirrorInsert} */
const noteInserts = {
  action: "teriock.notes",
  children: ["alternate", "error", "fanwar", "info", "instructions", "morganti", "success", "warning"].map(level => {
    return {
      action: `teriock.note-${level}`,
      html: `<aside class="notification ${level}"><selection>Add text here.</selection></aside>`,
      title: `TERIOCK.EDITOR.NOTES.${level}`,
    };
  }),
  title: "TERIOCK.EDITOR.Notes",
};

export default noteInserts;
