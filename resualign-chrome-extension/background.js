// background.js (Side Panel API)

// Ensures the side panel is enabled by default for all tabs
chrome.runtime.onInstalled.addListener(() => {
    chrome.sidePanel.setOptions({
        path: 'sidebar.html',
        enabled: true
    });
});

// CRITICAL: This makes the action button (icon) open the Side Panel
chrome.action.onClicked.addListener(async (tab) => {
    try {
        await chrome.sidePanel.open({ tabId: tab.id });
    } catch (error) {
        console.error("ResuAlign: Failed to open side panel:", error);
    }
});