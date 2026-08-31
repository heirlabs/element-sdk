/**
 * @defai/element-testing
 * Testing utilities for DEFAI elements
 */
export { createMockContext } from '@defai/element-sdk';
import type { ElementMetadata, ElementPermissions } from '@defai/element-sdk';
export interface TestElementOverrides {
    metadata?: Partial<ElementMetadata>;
    permissions?: Partial<ElementPermissions>;
}
export interface TestElement {
    metadata: ElementMetadata;
    permissions: ElementPermissions;
}
export declare function createTestElement(overrides?: TestElementOverrides): TestElement;
