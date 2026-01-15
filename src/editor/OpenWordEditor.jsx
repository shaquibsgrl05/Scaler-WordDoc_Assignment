import React, { useEffect, useMemo, useRef, useState } from "react";
import { EditorContent, useEditor, BubbleMenu } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Highlight from "@tiptap/extension-highlight";
import Color from "@tiptap/extension-color";
import { TextStyle } from "@tiptap/extension-text-style";

import TextAlign from "@tiptap/extension-text-align";

import { FontFamily } from "../extensions/FontFamily";
import { PageBreak } from "../extensions/PageBreak";
import { buildBackendFlushPayload, loadDocument, saveDocument } from "../containerStore/docStore";

import "../styles/docStyle.css";


const PAGE = {
  // A4-ish feel in pixels (screen-only)
  width: 794,     // ~8.27in * 96dpi
  height: 1123,   // ~11.69in * 96dpi
  margin: 72,     // 1 inch
  headerHeight: 56,
  footerHeight: 56,
};

const FONT_FAMILIES = [
  // System + popular open-source
  "Arial",
  "Verdana",
  "Calibri",
  "Times New Roman",
  "Georgia",
  "Nunito",
  "Inter",
  "Roboto",
  "Open Sans",
  "Lato",
  "Montserrat",
  "Poppins",
  "Raleway",
  "Merriweather",
  "Playfair Display",
  "Source Sans 3",
  "Work Sans",
  "Ubuntu",
  "Mukta",
  "Noto Sans",
  "Noto Serif",
  "PT Sans",
  "PT Serif",
  "Fira Sans",
  "Fira Code",
  "Inconsolata",
  "JetBrains Mono",
  "Oswald",
  "Rubik",
  "DM Sans",
];

const STYLE_PRESETS = [
  { label: "Normal", apply: (ed) => ed.chain().focus().setParagraph().run() },
  { label: "Title", apply: (ed) => ed.chain().focus().setHeading({ level: 1 }).run() },
  { label: "Subtitle", apply: (ed) => ed.chain().focus().setHeading({ level: 2 }).run() },
  { label: "Heading 1", apply: (ed) => ed.chain().focus().setHeading({ level: 1 }).run() },
  { label: "Heading 2", apply: (ed) => ed.chain().focus().setHeading({ level: 2 }).run() },
  { label: "Heading 3", apply: (ed) => ed.chain().focus().setHeading({ level: 3 }).run() },
];

function useDebouncedCallback(fn, delayMs) {
  const t = useRef(null);
  return (...args) => {
    if (t.current) clearTimeout(t.current);
    t.current = setTimeout(() => fn(...args), delayMs);
  };
}

export default function OpenWordEditor() {
  const initial = useMemo(() => loadDocument(), []);
  const [headerHTML, setHeaderHTML] = useState(initial?.header?.content || "<p>Header</p>");
  const [footerHTML, setFooterHTML] = useState(initial?.footer?.content || "<p>Footer</p>");

  const [pageCount, setPageCount] = useState(1);

  const pageSettings = useMemo(
    () => ({
      size: "A4",
      margin: { top: PAGE.margin, right: PAGE.margin, bottom: PAGE.margin, left: PAGE.margin },
    }),
    []
  );

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        history: true,
        // keep list nesting
        bulletList: { keepMarks: true, keepAttributes: true },
        orderedList: { keepMarks: true, keepAttributes: true },
      }),
      Underline,
      Highlight.configure({ multicolor: true }),
      TextStyle,
      Color,
      TextAlign.configure({
        types: ["heading", "paragraph"],
      }),
      FontFamily,
      PageBreak,
    ],
    content: initial?.doc || {
      type: "doc",
      content: [
        {
          type: "paragraph",
          content: [{ type: "text", text: "Welcome to OpenWord. Try Ctrl+B, Ctrl+I, Ctrl+U, Ctrl+Enter (Page Break)." }],
        },
      ],
    },
    editorProps: {
      attributes: {
        class: "openword-editor",
      },
      handleKeyDown(view, event) {
        // Word-like list shortcuts
        // Ctrl+Shift+8 = bullet list, Ctrl+Shift+7 = ordered list
        if (event.ctrlKey && event.shiftKey && event.key === "8") {
          event.preventDefault();
          editor?.chain().focus().toggleBulletList().run();
          return true;
        }
        if (event.ctrlKey && event.shiftKey && event.key === "7") {
          event.preventDefault();
          editor?.chain().focus().toggleOrderedList().run();
          return true;
        }
        // Align: Ctrl+L / Ctrl+E / Ctrl+R
        if (event.ctrlKey && !event.shiftKey && event.key.toLowerCase() === "l") {
          event.preventDefault();
          editor?.chain().focus().setTextAlign("left").run();
          return true;
        }
        if (event.ctrlKey && !event.shiftKey && event.key.toLowerCase() === "e") {
          event.preventDefault();
          editor?.chain().focus().setTextAlign("center").run();
          return true;
        }
        if (event.ctrlKey && !event.shiftKey && event.key.toLowerCase() === "r") {
          event.preventDefault();
          editor?.chain().focus().setTextAlign("right").run();
          return true;
        }
        return false;
      },
    },
    onUpdate({ editor }) {
      const payload = buildBackendFlushPayload({
        docJSON: editor.getJSON(),
        headerHTML,
        footerHTML,
        pageSettings,
      });
      debouncedSave(payload);
    },
  });

  const debouncedSave = useDebouncedCallback((payload) => saveDocument(payload), 300);

  // Re-save when header/footer changes (so it persists)
  useEffect(() => {
    if (!editor) return;
    const payload = buildBackendFlushPayload({
      docJSON: editor.getJSON(),
      headerHTML,
      footerHTML,
      pageSettings,
    });
    debouncedSave(payload);
  }, [headerHTML, footerHTML, editor, pageSettings]);

  // Pagination calculation: measure content height, add forced breaks
  const contentWrapRef = useRef(null);

  useEffect(() => {
    if (!contentWrapRef.current) return;

    const el = contentWrapRef.current;

    const calcPages = () => {
      const bodyHeightAvailable =
        PAGE.height - PAGE.headerHeight - PAGE.footerHeight - PAGE.margin * 2;

      // 1) base pages from total height
      const contentHeight = el.scrollHeight;

      // 2) extra pages caused by explicit page breaks
      const breaks = el.querySelectorAll("[data-page-break]");
      // Each break forces a new page boundary
      const forced = breaks.length;

      const base = Math.max(1, Math.ceil(contentHeight / bodyHeightAvailable));
      setPageCount(Math.max(base, forced + 1));
    };

    const ro = new ResizeObserver(() => calcPages());
    ro.observe(el);

    // Also recalc on editor transactions
    const interval = setInterval(calcPages, 400);

    calcPages();

    return () => {
      ro.disconnect();
      clearInterval(interval);
    };
  }, []);

  if (!editor) return null;

  const applyColor = (value) => editor.chain().focus().setColor(value).run();
  const applyHighlight = (value) => editor.chain().focus().toggleHighlight({ color: value }).run();

  return (
    <div className="openword-shell">
      <div className="toolbar">
        <div className="toolbar-group">
          <button
            className={editor.isActive("bold") ? "active" : ""}
            onClick={() => editor.chain().focus().toggleBold().run()}
            title="Bold (Ctrl+B)"
          >
            B
          </button>
          <BubbleMenu
  editor={editor}
  tippyOptions={{ duration: 100 }}
  shouldShow={({ editor }) => !editor.state.selection.empty}
>
  <div className="bubble">
    <button
      className={editor.isActive("bold") ? "active" : ""}
      onClick={() => editor.chain().focus().toggleBold().run()}
    >
      B
    </button>
    <button
      className={editor.isActive("italic") ? "active" : ""}
      onClick={() => editor.chain().focus().toggleItalic().run()}
    >
      I
    </button>
    <button
      className={editor.isActive("underline") ? "active" : ""}
      onClick={() => editor.chain().focus().toggleUnderline().run()}
    >
      U
    </button>
  </div>
</BubbleMenu>
          <button
            className={editor.isActive("italic") ? "active" : ""}
            onClick={() => editor.chain().focus().toggleItalic().run()}
            title="Italic (Ctrl+I)"
          >
            I
          </button>
          <button
            className={editor.isActive("underline") ? "active" : ""}
            onClick={() => editor.chain().focus().toggleUnderline().run()}
            title="Underline (Ctrl+U)"
          >
            U
          </button>

          <label className="mini">
            Color
            <input type="color" onChange={(e) => applyColor(e.target.value)} />
          </label>

          <label className="mini">
            Highlight
            <input type="color" defaultValue="#fff3a3" onChange={(e) => applyHighlight(e.target.value)} />
          </label>
        </div>

        <div className="toolbar-group">
          <select
            onChange={(e) => {
              const preset = STYLE_PRESETS.find((p) => p.label === e.target.value);
              preset?.apply(editor);
            }}
            defaultValue="Normal"
            title="Styles"
          >
            {STYLE_PRESETS.map((p) => (
              <option key={p.label} value={p.label}>
                {p.label}
              </option>
            ))}
          </select>

          <select
            onChange={(e) => editor.commands.setFontFamily(e.target.value)}
            defaultValue="Nunito"
            title="Font Family"
          >
            {FONT_FAMILIES.map((f) => (
              <option key={f} value={f} style={{ fontFamily: f }}>
                {f}
              </option>
            ))}
          </select>
        </div>

        <div className="toolbar-group">
          <button
            className={editor.isActive("bulletList") ? "active" : ""}
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            title="Bulleted list (Ctrl+Shift+8)"
          >
            • List
          </button>
          <button
            className={editor.isActive("orderedList") ? "active" : ""}
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
            title="Numbered list (Ctrl+Shift+7)"
          >
            1. List
          </button>

          <button onClick={() => editor.chain().focus().setTextAlign("left").run()} title="Align Left (Ctrl+L)">
            ⬅
          </button>
          <button onClick={() => editor.chain().focus().setTextAlign("center").run()} title="Align Center (Ctrl+E)">
            ⬍
          </button>
          <button onClick={() => editor.chain().focus().setTextAlign("right").run()} title="Align Right (Ctrl+R)">
            ➡
          </button>
        </div>

        <div className="toolbar-group">
          <button onClick={() => editor.commands.insertPageBreak()} title="Insert Page Break (Ctrl+Enter)">
            Page Break
          </button>
        </div>

        <div className="toolbar-right">
          <span className="page-indicator">Pages: {pageCount}</span>
        </div>
      </div>

      {/* Floating bubble menu (Good to have) */}
      <BubbleMenu
        editor={editor}
        tippyOptions={{ duration: 100 }}
        shouldShow={({ editor }) => !editor.state.selection.empty}
      >
        <div className="bubble">
          <button className={editor.isActive("bold") ? "active" : ""} onClick={() => editor.chain().focus().toggleBold().run()}>
            B
          </button>
          <button
            className={editor.isActive("italic") ? "active" : ""}
            onClick={() => editor.chain().focus().toggleItalic().run()}
          >
            I
          </button>
          <button
            className={editor.isActive("underline") ? "active" : ""}
            onClick={() => editor.chain().focus().toggleUnderline().run()}
          >
            U
          </button>
        </div>
      </BubbleMenu>

      <div className="page-area">
        {/* page background overlay (visual pagination, does NOT split the editor) */}
        <PageOverlay pageCount={pageCount} headerHTML={headerHTML} footerHTML={footerHTML} />

        <div className="editor-wrap" ref={contentWrapRef}>
          <EditorContent editor={editor} />
        </div>
      </div>

      <div className="hf-panel">
        <div className="hf">
          <div className="hf-title">Header (applies to all pages)</div>
          <textarea value={headerHTML} onChange={(e) => setHeaderHTML(e.target.value)} />
        </div>
        <div className="hf">
          <div className="hf-title">Footer (applies to all pages)</div>
          <textarea value={footerHTML} onChange={(e) => setFooterHTML(e.target.value)} />
        </div>
      </div>
    </div>
  );
}

function PageOverlay({ pageCount, headerHTML, footerHTML }) {
  const pages = Array.from({ length: pageCount }, (_, i) => i + 1);

  return (
    <div className="page-overlay">
      {pages.map((n) => (
        <div key={n} className="page">
          <div className="page-header" dangerouslySetInnerHTML={{ __html: headerHTML }} />
          <div className="page-body" />
          <div className="page-footer">
            <div dangerouslySetInnerHTML={{ __html: footerHTML }} />
            <div className="page-number">Page {n}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
