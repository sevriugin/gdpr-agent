# GDPR Privacy Agent Chrome Extension

AI-powered Chrome extension that automatically handles GDPR consent notices using natural language commands and in-browser AI (Chrome's Language Model API).

## Features

### 🎯 Two Operating Modes

#### 1. Training Mode
Record your interactions with GDPR notices to teach the agent:
- Right-click on any webpage → Select "Start GDPR Training Mode"
- Click through GDPR notice elements (buttons, checkboxes, layers)
- Agent records selectors, element types, and interaction patterns
- Right-click → "Stop GDPR Training Mode" to save

#### 2. Execution Mode
Execute natural language commands:

## Build and Run

This project uses Vite to build the Chrome Extension.

- Install dependencies:
  - npm install
- Development (serves popup.html for quick UI iteration):
  - npm run dev
  - Open http://localhost:5173/popup.html to preview the popup UI in a browser.
  - Note: Background and content scripts rely on the Chrome extension environment; use the build to test them.
- Build the extension:
  - npm run build
  - The output will be in the dist/ folder with the following files:
    - manifest.json
    - icons/*
    - popup.html
    - popup.js
    - background.js
    - content.js
- Load in Chrome:
  - Open chrome://extensions
  - Enable Developer Mode
  - Click "Load unpacked" and select the dist/ directory
