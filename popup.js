// Popup script for GDPR Privacy Agent

const promptInput = document.getElementById('promptInput');
const executeBtn = document.getElementById('executeBtn');
const acceptAllBtn = document.getElementById('acceptAllBtn');
const rejectAllBtn = document.getElementById('rejectAllBtn');
const statusDiv = document.getElementById('status');
const examples = document.querySelectorAll('.example');

// Handle execute button
executeBtn.addEventListener('click', async () => {
    const prompt = promptInput.value.trim();

    if (!prompt) {
        showStatus('Please enter a command', 'error');
        return;
    }

    await executePrompt(prompt);
});

// Handle quick action buttons
acceptAllBtn.addEventListener('click', () => {
    executePrompt('On GDPR notice agree to all and close');
});

rejectAllBtn.addEventListener('click', () => {
    executePrompt('On GDPR notice disagree to all and close');
});

// Handle example clicks
examples.forEach(example => {
    example.addEventListener('click', () => {
        promptInput.value = example.getAttribute('data-prompt');
        showStatus('Command loaded. Click Execute to run.', 'info');
    });
});

// Execute prompt in active tab
async function executePrompt(prompt) {
    try {
        showStatus('Executing...', 'info');

        const [tab] = await chrome.tabs.query({active: true, currentWindow: true});

        if (!tab) {
            showStatus('No active tab found', 'error');
            return;
        }

        // Send message to content script
        chrome.tabs.sendMessage(tab.id, {
            action: 'executeWithAI',
            prompt: prompt
        }, (response) => {
            if (chrome.runtime.lastError) {
                showStatus('Extension not loaded on this page. Try refreshing.', 'error');
                return;
            }

            showStatus('Command sent successfully!', 'success');

            // Close popup after short delay
            setTimeout(() => window.close(), 1500);
        });

    } catch (error) {
        showStatus('Error: ' + error.message, 'error');
    }
}

// Show status message
function showStatus(message, type) {
    statusDiv.textContent = message;
    statusDiv.className = `status ${type}`;

    if (type !== 'info') {
        setTimeout(() => {
            statusDiv.className = 'status';
        }, 3000);
    }
}

// Load saved prompt on open
chrome.storage.local.get(['lastPrompt'], (result) => {
    if (result.lastPrompt) {
        promptInput.value = result.lastPrompt;
    }
});

// Save prompt on input
promptInput.addEventListener('input', () => {
    chrome.storage.local.set({lastPrompt: promptInput.value});
});
