import { Mark, mergeAttributes } from "@tiptap/core";

export const FontFamily = Mark.create({
  name: "fontFamily",

  addOptions() {
    return {
      HTMLAttributes: {},
    };
  },

  addAttributes() {
    return {
      family: {
        default: null,
        parseHTML: (el) => el.style.fontFamily?.replace(/['"]/g, "") || null,
        renderHTML: (attrs) => {
          if (!attrs.family) return {};
          return { style: `font-family: ${attrs.family}` };
        },
      },
    };
  },

  parseHTML() {
    return [{ tag: "span[style*=font-family]" }];
  },

  renderHTML({ HTMLAttributes }) {
    return ["span", mergeAttributes(this.options.HTMLAttributes, HTMLAttributes), 0];
  },

  addCommands() {
    return {
      setFontFamily:
        (family) =>
        ({ chain }) =>
          chain().setMark(this.name, { family }).run(),

      unsetFontFamily:
        () =>
        ({ chain }) =>
          chain().unsetMark(this.name).run(),
    };
  },

  addKeyboardShortcuts() {
    return {
      // Example: Ctrl+Alt+F clears font family mark
      "Mod-Alt-f": () => this.editor.commands.unsetFontFamily(),
    };
  },
});
