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

function connectDirectives(policy: string): string[] {
  return policy
    .split(';')
    .map((directive) => directive.trim())
    .filter((directive) => directive.startsWith('connect-src'));
}

function policyFor(network: boolean): string {
  const sandbox = new ElementSandbox('csp-test', permissions(network));
  return (sandbox as any).getCSP() as string;
}

function loadSrcdoc(network: boolean, code: string, styles?: string): string {
  const sandbox = new ElementSandbox('csp-srcdoc', permissions(network));
  const iframe = { contentWindow: {}, srcdoc: '' };
  (sandbox as any).iframe = iframe;
  sandbox.loadElement(code, styles);
  return iframe.srcdoc;
}

describe('ElementSandbox network CSP', () => {
  it('emits a single deny connect-src when network permission is absent', () => {
    expect(connectDirectives(policyFor(false))).toEqual(["connect-src 'none'"]);
  });

  it('emits a single allow connect-src when network permission is granted', () => {
    expect(connectDirectives(policyFor(true))).toEqual(['connect-src *']);
  });

  it('does not treat a truthy non-boolean network flag as granted', () => {
    const sandbox = new ElementSandbox('csp-test', {
      ...permissions(false),
      network: 1 as unknown as boolean,
    });
    expect(connectDirectives((sandbox as any).getCSP())).toEqual([
      "connect-src 'none'",
    ]);
  });
});

describe('ElementSandbox srcdoc CSP enforcement', () => {
  it('embeds the policy as a meta tag before styles and scripts', () => {
    const html = loadSrcdoc(false, 'void 0', 'body{color:red}');
    const cspIndex = html.indexOf(
      'http-equiv="Content-Security-Policy"',
    );
    const styleIndex = html.indexOf('<style>');
    const scriptIndex = html.indexOf('<script>');

    expect(cspIndex).toBeGreaterThan(-1);
    expect(html).toContain("connect-src 'none'");
    expect(styleIndex).toBeGreaterThan(cspIndex);
    expect(scriptIndex).toBeGreaterThan(cspIndex);
  });

  it('puts the granted connect-src policy in the srcdoc document', () => {
    const html = loadSrcdoc(true, 'void 0');
    const meta = html.match(
      /http-equiv="Content-Security-Policy" content="([^"]+)"/,
    );
    expect(meta).not.toBeNull();
    expect(connectDirectives(meta?.[1] ?? '')).toEqual(['connect-src *']);
  });

  it('neutralizes script-tag breakout in untrusted element code', () => {
    const html = loadSrcdoc(
      false,
      '</script><script>window.__escaped=true</script>',
    );
    expect(html).toContain('<\\/script>');
    expect(html).not.toContain('</script><script>window.__escaped=true</script>');
  });

  it('neutralizes style-tag breakout in untrusted element styles', () => {
    const html = loadSrcdoc(
      false,
      'void 0',
      '</style><script>window.__styled=true</script>',
    );
    expect(html).toContain('<\\/style>');
    expect(html).not.toContain('</style><script>window.__styled=true</script>');
  });
});
