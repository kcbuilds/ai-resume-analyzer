// content-script.js

// 1. Define the container globally so the message listener can access it.
const SIDEBAR_ID = 'resumalign-sidebar-container';
const sidebarContainer = document.createElement('div');
sidebarContainer.id = SIDEBAR_ID;

function initSidebar() {
    // Check if the sidebar has already been added to prevent duplicates
    if (document.getElementById(SIDEBAR_ID)) {
        return;
    }

    // 2. Get the URL for the HTML file
    const sidebarUrl = chrome.runtime.getURL('sidebar.html');
    
    // 3. Fetch the HTML content
    fetch(sidebarUrl)
        .then(response => {
            if (!response.ok) {
                throw new Error(`Failed to load sidebar.html. Status: ${response.status}`);
            }
            return response.text();
        })
        .then(html => {
            sidebarContainer.innerHTML = html;

            // 4. Robust Injection: Try body first, then fallback to documentElement
            if (document.body) {
                document.body.appendChild(sidebarContainer);
                console.log("Resumind: Sidebar container appended to body.");
            } else if (document.documentElement) {
                document.documentElement.appendChild(sidebarContainer);
                console.warn("Resumind: Appended to documentElement as body was missing.");
            } else {
                console.error("Resumind: Cannot append sidebar, no root element found.");
            }
        })
        .catch(error => console.error("Resumind Injection Error:", error));
}

// 5. Message Listener: Toggles the visibility
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'toggle_sidebar') {
        
        if (sidebarContainer) {
            sidebarContainer.classList.toggle('open');
            console.log("Resumind: Sidebar visibility toggled.");
            sendResponse({ status: 'sidebar_toggled' });
        } else {
             sendResponse({ status: 'error_missing_container' });
        }
    }
    // CRITICAL: Return true for asynchronous response handling.
    return true; 
});

// Run initialization immediately to catch early events
initSidebar();