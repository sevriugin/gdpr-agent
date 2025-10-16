export class TrainingOverlay {
    constructor() {
        this.element = document.createElement('div');
        this.element.id = 'ai-training-overlay';
        this.element.style.cssText = `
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
        this.banner = document.createElement('div');
        this.banner.style.cssText = `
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
        this.banner.textContent = '🔴 TRAINING MODE ACTIVE - Click GDPR elements to record';
    }
    add() {
        document.body.appendChild(this.element);
        document.body.appendChild(this.banner);
    }
    remove() {
        this.element?.remove();
        this.banner?.remove();
    }
}
