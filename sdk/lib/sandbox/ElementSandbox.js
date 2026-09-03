"use strict";
/**
 * ElementSandbox
 * Provides isolation and security for element execution
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElementSandbox = void 0;
class ElementSandbox {
    constructor(elementId, permissions) {
        this.messageHandlers = new Map();
        this.elementId = elementId;
        this.permissions = permissions;
    }
    /**
     * Create the sandbox iframe
     */
    createSandbox(container) {
        this.iframe = document.createElement('iframe');
        this.iframe.sandbox.add('allow-scripts');
        // Add permissions based on element requirements
        if (this.permissions.clipboard) {
            this.iframe.sandbox.add('allow-clipboard-read');
            this.iframe.sandbox.add('allow-clipboard-write');
        }
        // Keep the iframe attribute for hosts that honor it. srcdoc documents
        // still need the meta policy in loadElement(); the attribute is not
        // applied to srcdoc in current browsers.
        this.iframe.setAttribute('csp', this.getCSP());
        // Style the iframe
        this.iframe.style.width = '100%';
        this.iframe.style.height = '100%';
        this.iframe.style.border = 'none';
        // Setup message channel
        this.setupMessageChannel();
        container.appendChild(this.iframe);
    }
    /**
     * Load element code into the sandbox
     */
    loadElement(code, styles) {
        if (!this.iframe || !this.iframe.contentWindow) {
            throw new Error('Sandbox not created');
        }
        const csp = this.escapeHtmlAttribute(this.getCSP());
        const safeStyles = styles ? this.escapeEmbeddedMarkup(styles) : '';
        const safeCode = this.escapeEmbeddedMarkup(code);
        const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta http-equiv="Content-Security-Policy" content="${csp}">
          <meta name="viewport" content="width=device-width, initial-scale=1">
          ${safeStyles ? `<style>${safeStyles}</style>` : ''}
          <script>
            // Element API proxy
            window.elementAPI = ${this.createAPIProxy()};
            
            // Message handler
            window.addEventListener('message', (event) => {
              if (event.source !== window.parent) return;
              
              const { type, id, method, args } = event.data;
              
              if (type === 'api-response') {
                const resolver = window.__apiResolvers[id];
                if (resolver) {
                  resolver(args[0]);
                  delete window.__apiResolvers[id];
                }
              }
            });
            
            window.__apiResolvers = {};
            window.__apiId = 0;
          </script>
        </head>
        <body>
          <div id="element-root"></div>
          <script>${safeCode}</script>
        </body>
      </html>
    `;
        this.iframe.srcdoc = html;
    }
    /**
     * Destroy the sandbox
     */
    destroy() {
        if (this.iframe) {
            this.iframe.remove();
            this.iframe = undefined;
        }
        this.messageHandlers.clear();
    }
    /**
     * Send message to the element
     */
    sendMessage(type, data) {
        if (!this.iframe || !this.iframe.contentWindow) {
            throw new Error('Sandbox not created');
        }
        this.iframe.contentWindow.postMessage({
            type,
            data
        }, '*');
    }
    /**
     * Register a message handler
     */
    onMessage(type, handler) {
        this.messageHandlers.set(type, handler);
    }
    /**
     * Setup message channel for communication
     */
    setupMessageChannel() {
        window.addEventListener('message', (event) => {
            if (event.source !== this.iframe?.contentWindow)
                return;
            const { type, data } = event.data;
            const handler = this.messageHandlers.get(type);
            if (handler) {
                handler(data);
            }
        });
    }
    /**
     * Get Content Security Policy
     */
    getCSP() {
        // Only an explicit boolean true grants network. Truthy non-booleans
        // (1, "yes") must not open connect-src; CSP keeps the first
        // connect-src directive and ignores later duplicates.
        const connectSrc = this.permissions.network === true ? "connect-src *" : "connect-src 'none'";
        return [
            "default-src 'self'",
            "script-src 'self' 'unsafe-inline'",
            "style-src 'self' 'unsafe-inline'",
            "img-src 'self' data: https:",
            "font-src 'self' data:",
            connectSrc,
        ].join('; ');
    }
    /**
     * Escape a value placed in a double-quoted HTML attribute.
     */
    escapeHtmlAttribute(value) {
        return value
            .replace(/&/g, '&amp;')
            .replace(/"/g, '&quot;')
            .replace(/</g, '&lt;');
    }
    /**
     * Prevent untrusted element code or styles from breaking out of their
     * embedding tags inside srcdoc.
     */
    escapeEmbeddedMarkup(value) {
        return value
            .replace(/<\/script/gi, '<\\/script')
            .replace(/<\/style/gi, '<\\/style');
    }
    /**
     * Create API proxy for the element
     */
    createAPIProxy() {
        const methods = [
            'getPortfolio',
            'getTransactions',
            'getPrices',
            'saveData',
            'loadData',
            'sendNotification',
            'analyzeImage',
            'analyzeToken',
            'emit',
            'on'
        ];
        const proxy = {};
        methods.forEach(method => {
            proxy[method] = `function(...args) {
        return new Promise((resolve) => {
          const id = window.__apiId++;
          window.__apiResolvers[id] = resolve;
          
          window.parent.postMessage({
            type: 'api-call',
            id,
            method: '${method}',
            args
          }, '*');
        });
      }`;
        });
        return `{${Object.entries(proxy).map(([k, v]) => `${k}: ${v}`).join(',')}}`;
    }
}
exports.ElementSandbox = ElementSandbox;
