"use strict";
/**
 * @defai/element-templates
 * Element templates for quick starts
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.getTemplate = exports.reactTemplate = exports.basicTemplate = void 0;
exports.basicTemplate = `
import {
  DefaiElement,
  ElementContext,
  ElementMetadata,
  ElementPermissions,
  ElementSettings,
  ElementSize
} from '@defai/element-sdk';

export class BasicElement extends DefaiElement {
  readonly metadata: ElementMetadata = {
    id: 'basic-element',
    name: 'Basic Element',
    version: '1.0.0',
    author: 'Your Name',
    description: 'A basic element template',
    category: 'Utilities',
    tags: ['basic', 'template'],
    icon: '📦',
    minSize: { width: 300, height: 200 },
    maxSize: { width: 800, height: 600 },
    defaultSize: { width: 400, height: 300 },
    tierRequired: 'free'
  };
  
  readonly permissions: ElementPermissions = {
    network: false,
    storage: true,
    notifications: false,
    clipboard: false,
    canReceiveFrom: [],
    canSendTo: [],
    portfolio: false,
    transactions: false,
    aiChat: false,
    wallet: false
  };
  
  async onMount(context: ElementContext) {
    console.log('Element mounted');
  }
  
  async onUnmount() {
    console.log('Element unmounted');
  }
  
  async onResize(size: ElementSize) {
    console.log('Element resized', size);
  }
  
  async onSettingsChange(settings: ElementSettings) {
    console.log('Settings changed', settings);
  }
}
`;
exports.reactTemplate = `
import React from 'react';
import {
  DefaiElement,
  ElementContext,
  ElementMetadata,
  ElementPermissions,
  ElementSettings,
  ElementSize
} from '@defai/element-sdk';
import { createRoot } from 'react-dom/client';

class ReactElement extends DefaiElement {
  readonly metadata: ElementMetadata = {
    id: 'react-element',
    name: 'React Element',
    version: '1.0.0',
    author: 'Your Name',
    description: 'A React-based element template',
    category: 'Utilities',
    tags: ['react', 'template'],
    icon: '⚛️',
    minSize: { width: 300, height: 200 },
    maxSize: { width: 800, height: 600 },
    defaultSize: { width: 400, height: 300 },
    tierRequired: 'free'
  };
  
  readonly permissions: ElementPermissions = {
    network: false,
    storage: true,
    notifications: false,
    clipboard: false,
    canReceiveFrom: [],
    canSendTo: [],
    portfolio: false,
    transactions: false,
    aiChat: false,
    wallet: false
  };
  
  async onMount(context: ElementContext) {
    const container = document.getElementById('element-root');
    if (!container) {
      throw new Error('Element root not found');
    }
    const root = createRoot(container);
    root.render(<App context={context} />);
  }
  
  async onUnmount() {
    // Cleanup
  }
  
  async onResize(size: ElementSize) {
    // Handle resize
  }
  
  async onSettingsChange(settings: ElementSettings) {
    // Handle settings change
  }
}

function App({ context }: { context: ElementContext }) {
  return (
    <div style={{ padding: '20px' }}>
      <h1>Hello from React Element!</h1>
      <p>User: {context.userId}</p>
      <p>Tier: {context.userTier}</p>
    </div>
  );
}

export default ReactElement;
`;
function getTemplate(name) {
    switch (name) {
        case 'basic':
            return exports.basicTemplate;
        case 'react':
            return exports.reactTemplate;
        default:
            return exports.basicTemplate;
    }
}
exports.getTemplate = getTemplate;
