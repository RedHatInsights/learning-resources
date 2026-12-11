import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import KBPanel from './KBPanel';
import LearnPanel from './LearnPanel';
import { hasBundleScope } from './bundleScope';

let mockBundleId = 'insights';
const mockBundles = [
  { id: 'insights', title: 'RHEL' },
  { id: 'ansible', title: 'Ansible' },
  { id: 'subscriptions', title: 'Subscription Services' },
];
const mockLoader = jest.fn();
const mockStore = { updateState: jest.fn() };
const mockChrome = {
  getBundleData: () => ({ bundleId: mockBundleId }),
  getAvailableBundles: () => mockBundles,
  auth: { getUser: jest.fn() },
};
jest.mock('@redhat-cloud-services/frontend-components/useChrome', () => ({
  useChrome: () => mockChrome,
}));
jest.mock(
  '@redhat-cloud-services/frontend-components-utilities/useSuspenseLoader',
  () => ({
    suspenseLoader: () => ({ loader: mockLoader, purgeCache: jest.fn() }),
  })
);
jest.mock('@scalprum/react-core', () => ({ useGetState: () => ({}) }));
jest.mock('../../../store/openQuickstartInHelpPanelStore', () => ({
  getOpenQuickstartInHelpPanelStore: () => mockStore,
}));
jest.mock('@patternfly/quickstarts', () => ({
  QuickStartContextProvider: ({ children }: { children: React.ReactNode }) =>
    children,
  QuickStartController: () => null,
  getDefaultQuickStartState: jest.fn(),
}));

const renderPanel = (panel: React.ReactElement) =>
  render(<IntlProvider locale="en">{panel}</IntlProvider>);

describe('product scope', () => {
  beforeEach(() => {
    mockBundleId = 'insights';
    mockLoader.mockResolvedValue([
      {},
      [
        {
          metadata: {
            name: 'rhel',
            tags: [
              { kind: 'bundle', value: 'ansible' },
              { kind: 'bundle', value: 'insights' },
            ],
          },
          spec: { displayName: 'RHEL resource', type: {} },
        },
        {
          metadata: {
            name: 'ansible',
            tags: [{ kind: 'bundle', value: 'ansible' }],
          },
          spec: { displayName: 'Ansible resource', type: {} },
        },
      ],
    ]);
  });

  it('recognizes any available product and falls back for unknown or home', () => {
    expect(hasBundleScope('insights', mockBundles)).toBe(true);
    expect(hasBundleScope('ansible', mockBundles)).toBe(true);
    expect(
      hasBundleScope('future-product', [
        { id: 'future-product', title: 'Future product' },
      ])
    ).toBe(true);
    expect(hasBundleScope('unknown', mockBundles)).toBe(false);
    expect(hasBundleScope('', mockBundles)).toBe(false);
    expect(hasBundleScope('home', [{ id: 'home', title: 'Home' }])).toBe(false);
  });

  it('defaults KB to the current product and preserves an explicit All selection', () => {
    renderPanel(
      <KBPanel
        setNewActionTitle={jest.fn()}
        mockArticles={[
          {
            id: '1',
            title: 'RHEL article',
            url: 'https://example.com/1',
            bundleTags: ['insights'],
          },
          {
            id: '2',
            title: 'Ansible article',
            url: 'https://example.com/2',
            bundleTags: ['ansible'],
          },
        ]}
      />
    );
    expect(screen.getByRole('button', { name: 'RHEL' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    expect(screen.getByText('RHEL article')).toBeInTheDocument();
    expect(screen.queryByText('Ansible article')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'All' }));
    expect(screen.getByText('Ansible article')).toBeInTheDocument();
    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: 'article' },
    });
    expect(screen.getByRole('button', { name: 'All' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
  });

  it('includes configured Insights KB articles even when their tags say RHEL', () => {
    renderPanel(<KBPanel setNewActionTitle={jest.fn()} />);
    expect(
      screen.getByText('System Information Collected by Red Hat Insights')
    ).toBeInTheDocument();
    expect(
      screen.queryByText('Automation Analytics Security and Data Handling')
    ).not.toBeInTheDocument();
  });

  it('includes subscription articles for the Chrome subscriptions ID', () => {
    mockBundleId = 'subscriptions';
    renderPanel(<KBPanel setNewActionTitle={jest.fn()} />);
    expect(
      screen.getByRole('button', { name: 'Subscription Services' })
    ).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('Simple Content Access')).toBeInTheDocument();
    expect(
      screen.queryByText('Automation Analytics Security and Data Handling')
    ).not.toBeInTheDocument();
    expect(hasBundleScope('subscriptions', [])).toBe(true);
  });

  it('defaults Learn to the current product and allows All', async () => {
    renderPanel(<LearnPanel setNewActionTitle={jest.fn()} />);
    await waitFor(() =>
      expect(screen.getByText('RHEL resource')).toBeInTheDocument()
    );
    expect(screen.queryByText('Ansible resource')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'RHEL' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    fireEvent.click(screen.getByRole('button', { name: 'All' }));
    expect(screen.getByText('Ansible resource')).toBeInTheDocument();
  });

  it('shows all KB content for an unknown product', () => {
    mockBundleId = 'unknown';
    renderPanel(
      <KBPanel
        setNewActionTitle={jest.fn()}
        mockArticles={[
          {
            id: '1',
            title: 'Any article',
            url: 'https://example.com/1',
            bundleTags: ['insights'],
          },
        ]}
      />
    );
    expect(screen.getByText('Any article')).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'unknown' })
    ).not.toBeInTheDocument();
  });
});
