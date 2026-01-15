const STORAGE_KEY = "openword:doc:v1";

export function loadDocument() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function saveDocument(payload) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

export function buildBackendFlushPayload({ docJSON, headerHTML, footerHTML, pageSettings }) {
  return {
    version: 1,
    updatedAt: Date.now(),
    page: pageSettings,
    header: { content: headerHTML },
    footer: { content: footerHTML },
    doc: docJSON, // TipTap/ProseMirror JSON
  };
}
