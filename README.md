# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.



✨ Features

✅ Core Text Formatting (Must-Have)

- Bold, Italic, Underline
- Font Color & Text Highlight
- Text Alignment: Left, Center, Right
- Font Styles:
- Normal
- Title
- Subtitle
- Heading 1 / 2 / 3
- Font Family Selection
- System fonts (Arial, Verdana, Calibri, etc.)
- 25+ open-source fonts (Google Fonts)

✅ Lists & Structure

- Bulleted lists
- Numbered lists
- Nested lists
- Indentation preserved across formatting

✅ Pagination (Word-like Experience)

- Visual A4-style pages
- Page Break insertion at cursor position
- Auto page numbering
- Automatically updates when pages are added/removed
- Consistent layout across pages
- Pagination is implemented visually while keeping a single continuous document, ensuring smooth selection, copy/paste, and formatting across pages.

✅ Header & Footer

- Customizable Header and Footer
- Applied to all pages by default
- Automatically rendered per page
- Footer includes dynamic page numbers

✅ Selection & Clipboard

- Text selection across pages
- Cut / Copy / Paste (native + editor safe)
- Select-all supported

✅ Floating Formatting Menu (Good-to-Have)

- Contextual Bubble Menu
- Appears when text is selected
- Quick access to:
- Bold
- Italic
- Underline

✅ Keyboard Shortcuts (Must-Have)
- Action	              Shortcut
- Bold	              Ctrl + B
- Italic	              Ctrl + I
- Underline	          Ctrl + U
- Bulleted List	    Ctrl + Shift + 8
- Numbered List	    Ctrl + Shift + 7
- Align Left	        Ctrl + L
- Align Center	    Ctrl + E
- Align Right	        Ctrl + R
- Insert Page Break	Ctrl + Enter
- Cut / Copy / Paste	Native OS shortcuts


✅ Persistence (Frontend-Only)

- Document content stored in LocalStorage
- Saved as structured JSON
- Designed to be directly flushable to backend (REST / gRPC / WebSocket)


🏗 Architecture Overview

```
src/
 ├── editor/
 │    ├── OpenWordEditor.jsx        # Main editor + pagination logic
 │    ├── extensions/
 │    │    ├── FontFamily.js        # Custom font-family mark
 │    │    └── PageBreak.js         # Custom page-break node
 │
 ├── conatainerStore/
 │    └── docStore.js               # LocalStorage persistence layer
 │
 ├── styles/
 │    └── docStyle.css              # Word-like layout & page styling
 │
 ├── App.jsx
 └── main.jsx
```

 🗂 Data Model (Backend-Ready)

 The document is stored as a single JSON object:

 {
  "version": 1,
  "updatedAt": 1736920000000,
  "page": {
    "size": "A4",
    "margin": { "top": 72, "right": 72, "bottom": 72, "left": 72 }
  },
  "header": { "content": "<p>Header</p>" },
  "footer": { "content": "<p>Footer</p>" },
  "doc": {
    "type": "doc",
    "content": [ ...TipTap JSON... ]
  }
}


This structure can be sent as-is to:

REST API
WebSocket
gRPC service

No transformation required.

🚀 Getting Started

Prerequisites

Node.js ≥ 18
npm

Install
npm install

npm run dev
Open: http://localhost:5173


📌 Tech Stack

React 19
Vite
TipTap v3 (ProseMirror)
CSS (custom Word-style layout)
LocalStorage

👨‍💻 Author Notes

This project demonstrates:
- Rich-text editor architecture
- Complex UI state management
- Keyboard accessibility
- Scalable document data modeling
- Production-ready frontend design decisions

🏗 OpenWord – Architecture Diagrams
1️⃣ High-Level Architecture

```
┌──────────────────────────────┐
│          Browser UI          │
│   (React + Vite Application) │
└───────────────┬──────────────┘
                │
                ▼
┌──────────────────────────────┐
│        OpenWordEditor        │
│  - Toolbar                  │
│  - Bubble Menu              │
│  - Pagination Layer         │
│  - Header/Footer Layer      │
└───────────────┬──────────────┘
                │
                ▼
┌──────────────────────────────┐
│        TipTap Editor         │
│   (ProseMirror Engine)      │
│  - Document State (JSON)    │
│  - Selection & History      │
│  - Keyboard Shortcuts       │
└───────────────┬──────────────┘
                │
                ▼
┌──────────────────────────────┐
│     Persistence Layer        │
│  (LocalStorage / IndexedDB)  │
│  - Debounced Saves           │
│  - Backend-ready Payload     │
└──────────────────────────────┘
```