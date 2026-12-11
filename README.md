# WhatsApp Web Hover Blur Extension

A personal Chrome extension that protects your privacy on WhatsApp Web by blurring messages and other selected content. Content becomes visible only when you hover over it.

## Features

- **Automatic Blur:** WhatsApp content remains blurred by default.
- **Hover to Reveal:** Hover over a message to reveal its content.
- **Individual Message Reveal:** Only the hovered message should become visible.
- **Auto Blur:** Content becomes blurred again when you move the mouse away.
- **Enable/Disable:** Easily enable or disable blur protection.
- **Local Extension:** Runs directly in Chrome without requiring a backend or database.

## Technologies Used

- HTML5
- CSS3
- JavaScript
- Chrome Extension Manifest V3
- Chrome Storage API
- DOM API
- MutationObserver API

## Project Structure

```text
wp-web-extension/
│
├── manifest.json
├── content.js
├── style.css
│
└── popup/
    ├── popup.html
    ├── popup.css
    └── popup.js
```

## Installation Guide

### Step 1: Download the Project

Clone the repository:

```bash
git clone https://github.com/asutoshs170-hub/wp-web-extension.git
```

Or download the repository as a ZIP file from GitHub.

### Step 2: Open Chrome Extensions

Open Google Chrome and navigate to:

```text
chrome://extensions
```

### Step 3: Enable Developer Mode

- Turn ON Developer Mode.
- Click on the **Load unpacked** button.

### Step 4: Select Project Folder

Select the downloaded `wp-web-extension` folder containing `manifest.json`.

The extension will now be installed in Chrome.

## How to Use

1. Open [WhatsApp Web](https://web.whatsapp.com/).
2. Log in to your WhatsApp account.
3. Refresh the page after installing the extension.
4. Click the Chrome Extensions icon.
5. Open **WhatsApp Hover Blur**.
6. Enable blur protection.
7. Hover over a message to reveal its content.
8. Move your mouse away to blur the message again.

## Enable / Disable Protection

You can enable or disable the blur functionality anytime using the extension popup.

## Requirements

- Google Chrome browser
- WhatsApp Web
- No Node.js or npm installation required.

## Privacy

- Runs locally in your Chrome browser.
- No backend or database required.
- No external server required.
- Not published on the Chrome Web Store.

## Repository

https://github.com/asutoshs170-hub/wp-web-extension

---

**Note:** This is a personal-use Chrome extension. WhatsApp Web DOM changes may require future selector updates.
