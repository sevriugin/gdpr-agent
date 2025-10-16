let trainingMode = false;
let recordedInteractions = [];

// Initialize context menus
chrome.runtime.onInstalled.addListener(() => {
    chrome.contextMenus.create({
        id: 'gdpr-training-mode',
        title: 'Start GDPR Training Mode',
        contexts: ['page']
    });

    chrome.contextMenus.create({
        id: 'gdpr-stop-training',
        title: 'Stop GDPR Training Mode',
        contexts: ['page'],
        enabled: false
    });
});

// Handle context menu clicks
chrome.contextMenus.onClicked.addListener((info, tab) => {
    if (info.menuItemId === 'gdpr-training-mode') {
        startTrainingMode(tab.id);
    } else if (info.menuItemId === 'gdpr-stop-training') {
        stopTrainingMode(tab.id);
    }
});

function startTrainingMode(tabId) {
    trainingMode = true;
    recordedInteractions = [];

    chrome.contextMenus.update('gdpr-training-mode', {enabled: false});
    chrome.contextMenus.update('gdpr-stop-training', {enabled: true});

    chrome.tabs.sendMessage(tabId, {
        action: 'startTraining',
        message: 'Training mode activated. Click on GDPR notice elements.'
    }).then(() => console.log('Training mode started'));
}

function stopTrainingMode(tabId) {
    trainingMode = false;

    chrome.contextMenus.update('gdpr-training-mode', {enabled: true});
    chrome.contextMenus.update('gdpr-stop-training', {enabled: false});

    chrome.tabs.sendMessage(tabId, {
        action: 'stopTraining',
        interactions: recordedInteractions
    }).then(() => console.log('Training mode stopped'));

    // Save training data
    saveTrainingData().then(() => console.log('Training data saved'));
}

async function saveTrainingData() {
    const currentData = await chrome.storage.local.get(['trainingData']) || {};
    const trainingData = currentData.trainingData || [];

    trainingData.push({
        timestamp: Date.now(),
        url: recordedInteractions[0]?.url || 'unknown',
        interactions: recordedInteractions
    });

    await chrome.storage.local.set({trainingData});
}

// Handle messages from content scripts
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'recordInteraction') {
        recordedInteractions.push({
            ...request.data,
            timestamp: Date.now(),
            url: sender.tab?.url
        });
        sendResponse({success: true});
    } else if (request.action === 'executePrompt') {
        executeGDPRPrompt(sender.tab.id, request.prompt).then(() => console.log('Prompt executed'));
    } else if (request.action === 'getTrainingData') {
        chrome.storage.local.get(['trainingData']).then(data => {
            sendResponse({trainingData: data.trainingData || []});
        });
        return true;
    } else if (request.action === 'setBadge') {
        // Handle badge updates from content script (MV3 uses chrome.action)
        const tabId = sender.tab?.id;
        if (tabId != null) {
            const text = request.show ? '᠅' : '';
            // Set background color once; harmless to call multiple times
            chrome.action.setBadgeBackgroundColor({ color: '#820', tabId });
            chrome.action.setBadgeTextColor({ color: '#FFF', tabId});
            chrome.action.setBadgeText({ text, tabId });
        }
        // No async response needed
    }
});

async function executeGDPRPrompt(tabId, prompt) {
    // Send to content script to execute with AI
    await chrome.tabs.sendMessage(tabId, {
        action: 'executeWithAI',
        prompt: prompt
    });
}
