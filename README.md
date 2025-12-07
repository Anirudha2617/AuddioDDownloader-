# 🎵 Audio Div Downloader Extension

A browser extension for Chrome/Edge that allows you to download audio files from elements.envato.com by selecting div elements containing audio players.

## Features

- 🎯 **Visual Selection Mode** - Hover over divs with green highlight to identify audio players
- 🎵 **Automatic Audio Extraction** - Finds and extracts audio URLs from selected divs
- ⬇️ **One-Click Download** - Downloads audio files directly to your browser's download folder
- 🎨 **Modern UI** - Beautiful gradient popup with status indicators
- 🔔 **Visual Feedback** - In-page notifications for all actions

## Installation

### Chrome/Edge

1. **Download the Extension**
   - The extension files are located in: `e:\select-div-downloader`

2. **Open Extensions Page**
   - Chrome: Navigate to `chrome://extensions/`
   - Edge: Navigate to `edge://extensions/`

3. **Enable Developer Mode**
   - Toggle the "Developer mode" switch in the top right corner

4. **Load the Extension**
   - Click "Load unpacked"
   - Browse to `e:\select-div-downloader`
   - Click "Select Folder"

5. **Verify Installation**
   - You should see "Audio Div Downloader" in your extensions list
   - The extension icon should appear in your browser toolbar

## How to Use

1. **Navigate to Envato Elements**
   - Go to https://elements.envato.com/sound-effects/winter (or any audio page)

2. **Open the Extension**
   - Click the extension icon in your browser toolbar

3. **Enable Selection Mode**
   - Click "Enable Selection Mode" in the popup
   - The status should change to "Active"

4. **Select Audio Div**
   - Hover over different elements on the page
   - They will be highlighted with a green outline
   - Click on a div containing an audio player (the waveform slider area)

5. **Download Starts**
   - The extension will automatically:
     - Find the associated play button
     - Click it to load the audio
     - Extract the audio URL
     - Start the download
   - You'll see notifications showing the progress

6. **Find Your Audio**
   - Check your browser's Downloads folder
   - Files are named: `envato-audio-{timestamp}-preview.m4a`

## Technical Details

- **Manifest Version**: 3
- **Permissions**: 
  - `activeTab` - Access to current tab
  - `downloads` - Ability to download files
  - `scripting` - Inject content scripts
  - `storage` - Save selection mode state
- **Supported Sites**: elements.envato.com
- **Audio Format**: M4A (preview files)

## File Structure

```
select-div-downloader/
├── manifest.json       # Extension configuration
├── popup.html         # Extension popup UI
├── popup.js           # Popup logic
├── content.js         # Page interaction & audio extraction
├── background.js      # Download handling
├── style.css          # Injected styles
├── icon16.png         # Extension icon (16x16)
├── icon48.png         # Extension icon (48x48)
├── icon128.png        # Extension icon (128x128)
└── README.md          # This file
```

## Troubleshooting

### Extension doesn't load
- Make sure Developer Mode is enabled
- Check that all required files are present in the folder
- Look for errors in the Extensions page

### Selection mode doesn't activate
- Ensure you're on elements.envato.com
- Refresh the page and try again
- Check browser console for errors (F12)

### Download doesn't start
- Make sure you clicked on an actual audio player div
- Wait for the audio to load (green notification appears)
- Check browser's download permissions

### Wrong audio downloads
- Try clicking directly on the waveform/slider area
- Avoid clicking on buttons or text elements
- Look for divs with the audio preview progress indicator

## Important Notes

⚠️ **Preview Files Only**: This extension downloads audio preview files (typically 30 seconds), not full-length tracks. Preview files from Envato Elements may be watermarked.

⚠️ **Legal Use**: Ensure you have proper licensing rights before using downloaded audio in your projects. This tool is for previewing convenience only.

## Support

For issues or questions, check the browser console (F12) for error messages. The extension logs detailed information about its operations.
