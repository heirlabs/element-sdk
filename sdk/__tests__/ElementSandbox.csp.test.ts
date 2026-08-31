import { ElementPermissions } from '../src/interfaces';
import { ElementSandbox } from '../src/sandbox/ElementSandbox';

function permissions(network: boolean): ElementPermissions {
  return {
    network,
    storage: false,
    notifications: false,
    clipboard: false,
    canReceiveFrom: [],
    canSendTo: [],
    portfolio: false,
    transactions: false,
    aiChat: false,
    wallet: false,
  };
}

function connectDirectives(network: boolean): string[] {
  const sandbox = new ElementSandbox('csp-test', permissions(network));
  const policy = (sandbox as any).getCSP() as string;
  return policy
    .split(';')
    .map((directive) => directive.trim())
    .filter((directive) => directive.startsWith('connect-src'));
}

describe('ElementSandbox network CSP', () => {
  it('denies connections when network permission is absent', () => {
    expect(connectDirectives(false)).toEqual(["connect-src 'none'"]);
  });

  it('allows connections when network permission is granted', () => {
    expect(connectDirectives(true)).toEqual(['connect-src *']);
  });
});
