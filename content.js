SYSTEM_PROMPT = `You are a GDPR consent manager assistant. Analyze the DOM structure of a GDPR notice and provide step-by-step instructions to fulfill user requests.
        
Available actions:
- click(selector): Click an element
- scroll(direction): Scroll up or down
- toggleCheckbox(selector, state): Toggle checkbox on/off
- wait(ms): Wait for specified milliseconds

Respond with JSON array of actions. Example:
[
  {"action": "click", "selector": "#configure-button", "description": "Open configuration"},
  {"action": "wait", "duration": 500},
  {"action": "click", "selector": ".reject-all-vendors", "description": "Reject all vendors"}
]`

class GDPRAgent {
    constructor() {
        this.overlayElement = null;
        this.detectedNotice = null;
        this.session = null;
        this.params = null;
    }

    async initialize() {
        // Check if AI is available
        if ('LanguageModel' in window && typeof window.LanguageModel === 'function') {
            this.params = {
                initialPrompts: [
                    {
                        role: 'system',
                        content: SYSTEM_PROMPT,
                    },
                ],
                temperature: 1,
                topK: 1,
            };
            try {
                this.session ??= await window.LanguageModel.create(this.params);
                if (this.session) {
                    console.log('[GDPR Agent] AI Language Model available');
                }
            } catch (e) {
                console.warn('[GDPR Agent] AI not available:', e);
                await this.reset();
            }
        } else {
            console.warn('[GDPR Agent] AI not available');
        }

        // Monitor page for GDPR notices
        this.startMonitoring();
    }

    async reset() {
        if (this.session) {
            this.session.destroy();
        }
        this.session = null;
    };

    startMonitoring() {
        console.log('[GDPR Agent] Starting monitoring');
        // Detect GDPR notices on page load
        this.detectGDPRNotice();

        // Watch for dynamic notices
        const observer = new MutationObserver(() => {
            if (!this.detectedNotice) {
                this.detectGDPRNotice();
            }
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
    }

    detectGDPRNotice() {
        console.log('[GDPR Agent] Detecting GDPR notice');

        const patterns = [
            '.privacy-cp-wall',
            '#didomi-consent-popup',
            '#onetrust-banner-sdk',
            '#didomi-popup',
            '#didomi-host',
            '#cookiebot',
            '.cky-consent-container',
            '.cc-window',
            '[data-consent-manager]'
        ];

        for (const pattern of patterns) {
            const elements = document.querySelectorAll(pattern);
            for (const el of elements) {
                if (this.isVisibleElement(el)) {
                    this.detectedNotice = el;
                    console.log('[GDPR Agent] GDPR notice detected:', el);
                    this.notifyUser();
                    return el;
                }
            }
        }
        console.log('[GDPR Agent] No GDPR notice detected');

        return null;
    }

    isVisibleElement(el) {
        const style = window.getComputedStyle(el);
        return style.display !== 'none' &&
            style.visibility !== 'hidden' &&
            style.opacity !== '0' &&
            el.offsetWidth > 0 &&
            el.offsetHeight > 0;
    }

    notifyUser() {
        const indicator = document.createElement('div');
        indicator.id = 'ai-agent-indicator';
        indicator.style.cssText = `
      position: fixed;
      top: 10px;
      right: 10px;
      background: #4CAF50;
      color: white;
      padding: 8px 12px;
      border-radius: 4px;
      font-size: 12px;
      z-index: 999999;
      box-shadow: 0 2px 8px rgba(0,0,0,0.2);
    `;
        indicator.textContent = 'GDPR Notice Detected';
        document.body.appendChild(indicator);

        setTimeout(() => indicator.remove(), 3000);
    }

    startTraining() {
        this.showTrainingOverlay();
        this.attachTrainingListeners();
    }

    stopTraining() {
        this.removeTrainingOverlay();
        this.detachTrainingListeners();
    }

    showTrainingOverlay() {
        this.overlayElement = document.createElement('div');
        this.overlayElement.id = 'ai-training-overlay';
        this.overlayElement.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(255, 0, 0, 0.05);
      pointer-events: none;
      z-index: 999998;
      border: 3px solid red;
    `;

        const banner = document.createElement('div');
        banner.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      background: #f44336;
      color: white;
      padding: 12px;
      text-align: center;
      font-weight: bold;
      z-index: 999999;
      font-size: 14px;
    `;
        banner.textContent = '🔴 TRAINING MODE ACTIVE - Click GDPR elements to record';

        document.body.appendChild(this.overlayElement);
        document.body.appendChild(banner);
        this.overlayElement.banner = banner;
    }

    removeTrainingOverlay() {
        if (this.overlayElement) {
            this.overlayElement.banner?.remove();
            this.overlayElement.remove();
            this.overlayElement = null;
        }
    }

    attachTrainingListeners() {
        this.clickHandler = (e) => this.handleTrainingClick(e);
        document.addEventListener('click', this.clickHandler, true);
    }

    detachTrainingListeners() {
        if (this.clickHandler) {
            document.removeEventListener('click', this.clickHandler, true);
        }
    }

    handleTrainingClick(e) {
        e.preventDefault();
        e.stopPropagation();
        /**
         * Normalize a target: if a span (or any descendant) inside a button is clicked,
         *  the button should be the target.
         */
        let target = e.target;
        if (target && target.nodeType === Node.ELEMENT_NODE) {
            const el = /** @type {Element} */ (target);
            if (el.tagName.toLowerCase() !== 'button' && el.role !== 'button') {
                const btn = el.closest('button, a, [role="button"]');
                if (btn) {
                    target = btn;
                }
            }
        }

        const interactionData = this.extractElementData(target);

        // Record interaction
        chrome.runtime.sendMessage({
            action: 'recordInteraction',
            data: interactionData
        }).then(() => console.log('[GDPR Agent] Interaction recorded:', interactionData));

        // Visual feedback
        this.highlightElement(target);
    }

    extractElementData(element) {
        // Generate unique selector
        const selector = this.generateSelector(element);

        // Extract semantic information
        const data = {
            selector: selector,
            tagName: element.tagName.toLowerCase(),
            text: element.textContent.trim().substring(0, 200),
            innerHTML: element.innerHTML.substring(0, 500),
            attributes: {},
            position: element.getBoundingClientRect(),
            type: this.classifyElement(element)
        };

        // Store relevant attributes
        for (const attr of element.attributes) {
            if (['id', 'class', 'role', 'aria-label', 'data-action', 'data-purpose'].includes(attr.name)) {
                data.attributes[attr.name] = attr.value;
            }
        }

        return data;
    }

    generateSelector(element) {
        // Generate CSS selector
        if (element.id) return `#${element.id}`;

        const path = [];
        let current = element;

        while (current && current !== document.body) {
            let selector = current.tagName.toLowerCase();

            if (current.className) {
                const classes = Array.from(current.classList)
                    .filter(c => !c.match(/^(active|selected|hover)/))
                    .slice(0, 2)
                    .join('.');
                if (classes) selector += `.${classes}`;
            }

            path.unshift(selector);
            current = current.parentElement;

            if (path.length > 4) break;
        }

        return path.join(' > ');
    }

    classifyElement(element) {
        const text = element.textContent.toLowerCase();
        const attrs = JSON.stringify(element.attributes).toLowerCase();

        if (text.match(/accept|agree|allow|consent|ok/)) return 'accept-all';
        if (text.match(/reject|decline|disagree|deny/)) return 'reject-all';
        if (text.match(/configure|manage|customize|settings|preferences/)) return 'configure';
        if (text.match(/save|confirm|apply/)) return 'save';
        if (text.match(/purpose|category/)) return 'purpose';
        if (text.match(/vendor|partner|provider/)) return 'vendor';
        if (attrs.match(/checkbox|toggle|switch/)) return 'toggle';

        return 'unknown';
    }

    highlightElement(element) {
        const original = element.style.outline;
        element.style.outline = '3px solid #00ff00';

        setTimeout(() => {
            element.style.outline = original;
        }, 500);
    }

    async executeWithAI(prompt) {
        try {
            this.detectGDPRNotice();

            if (!this.detectedNotice) {
                console.log('[GDPR Agent] No GDPR notice detected');
                return;
            }

            if (!this.session) {
                console.log('[GDPR Agent] AI not available');
                return;
            }

            console.log('[GDPR Agent] Executing prompt:', prompt);

            // Analyze the notice
            const noticeStructure = this.analyzeNoticeStructure();

            console.log('[GDPR Agent] Analyzed notice structure:', noticeStructure);

            const inputPrompt = `User request: "${prompt}" GDPR Notice Structure: ${JSON.stringify(noticeStructure, null, 2)} Provide step-by-step actions to fulfill this request.`

            const analysis = await this.session.prompt(inputPrompt);

            console.log('[GDPR Agent] AI Response:', analysis);

            // Parse and execute actions
            const actions = this.parseAIResponse(analysis);
            await this.executeActions(actions);

        } catch (error) {
            console.error('[GDPR Agent] AI execution error:', error);
            await this.reset();
        }
    }

    analyzeNoticeStructure() {
        this.detectGDPRNotice();

        const buttons = Array.from(this.detectedNotice.querySelectorAll('button, [role="button"], a'))
            .map(btn => ({
                selector: this.generateSelector(btn),
                text: btn.textContent.trim(),
                type: this.classifyElement(btn)
            }));

        const checkboxes = Array.from(this.detectedNotice.querySelectorAll('input[type="checkbox"], [role="checkbox"]'))
            .map(cb => ({
                selector: this.generateSelector(cb),
                label: cb.labels?.[0]?.textContent.trim() || '',
                checked: cb.checked
            }));

        return {
            root: this.generateSelector(this.detectedNotice),
            buttons,
            checkboxes,
            hasLayers: this.detectedNotice.querySelectorAll('[role="dialog"], .modal').length > 1
        };
    }

    parseAIResponse(response) {
        try {
            // Extract JSON from response
            const jsonMatch = response.match(/\[[\s\S]*]/);
            if (jsonMatch) {
                return JSON.parse(jsonMatch[0]);
            }
        } catch (e) {
            console.error('[GDPR Agent] Failed to parse AI response:', e);
        }
        return [];
    }

    async executeActions(actions) {
        for (const action of actions) {
            console.log('[GDPR Agent] Executing:', action);

            try {
                switch (action.action) {
                    case 'click':
                        await this.clickElement(action.selector);
                        break;
                    case 'scroll':
                        await this.scrollPage(action.direction);
                        break;
                    case 'toggleCheckbox':
                        await this.toggleCheckbox(action.selector, action.state);
                        break;
                    case 'wait':
                        await this.wait(action.duration);
                        break;
                }
            } catch (error) {
                console.error('[GDPR Agent] Action failed:', action, error);
            }
        }
    }

    async clickElement(selector) {
        const element = document.querySelector(selector);
        if (element) {
            element.click();
            await this.wait(300);
        }
    }

    async scrollPage(direction) {
        const distance = direction === 'down' ? 300 : -300;
        window.scrollBy({top: distance, behavior: 'smooth'});
        await this.wait(500);
    }

    async toggleCheckbox(selector, state) {
        const element = document.querySelector(selector);
        if (element && element.checked !== state) {
            element.click();
            await this.wait(200);
        }
    }

    wait(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// Initialize agent
const agent = new GDPRAgent();
agent.initialize().then(() => console.log('[GDPR Agent] Initialized'));

// Listen for messages from background script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'startTraining') {
        agent.startTraining();
        sendResponse({success: true});
    } else if (request.action === 'stopTraining') {
        agent.stopTraining();
        sendResponse({success: true});
    } else if (request.action === 'executeWithAI') {
        agent.executeWithAI(request.prompt).then(() => console.log('[GDPR Agent] AI execution complete'));
        sendResponse({success: true});
    }
});
