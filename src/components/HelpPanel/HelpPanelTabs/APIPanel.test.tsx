import React from 'react';
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import APIPanel, {
  convertToConsoleDocsUrl,
  getConsoleBaseUrl,
} from './APIPanel';
import {
  fetchBundleInfo,
  fetchBundles,
} from '../../../utils/fetchBundleInfoAPI';

// Mock the fetch functions
jest.mock('../../../utils/fetchBundleInfoAPI');

// Mock useOramaSearch hook
const mockQuery = jest.fn().mockResolvedValue([]);
type SearchDoc = {
  name: string;
  displayName: string;
  services: string[];
  bundleLabels: string[];
  url: string;
};
const mockUseOramaSearch = jest.fn<
  { query: typeof mockQuery; isReady: boolean },
  [SearchDoc[], unknown]
>(() => ({
  query: mockQuery,
  isReady: true,
}));
jest.mock('chrome/search/useOramaSearch', () => ({
  __esModule: true,
  default: (docs: SearchDoc[], schema: unknown) =>
    mockUseOramaSearch(docs, schema),
}));

// Mock useChrome hook
let mockBundleId = 'insights';
jest.mock('@redhat-cloud-services/frontend-components/useChrome', () => ({
  useChrome: () => ({
    getBundleData: () => ({ bundleId: mockBundleId }),
    getAvailableBundles: () => [
      { id: 'insights', title: 'RHEL' },
      { id: 'subscriptions', title: 'Subscription Services' },
    ],
    chromeHistory: { push: jest.fn(), replace: jest.fn() },
    drawerActions: { setDrawerPanelContent: jest.fn() },
    getEnvironment: () => 'prod',
  }),
}));

const mockFetchBundleInfo = fetchBundleInfo as jest.MockedFunction<
  typeof fetchBundleInfo
>;
const mockFetchBundles = fetchBundles as jest.MockedFunction<
  typeof fetchBundles
>;

describe('APIPanel', () => {
  const mockSetNewActionTitle = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    mockBundleId = 'insights';
  });

  it('matches subscription catalog labels on merged API records', async () => {
    mockBundleId = 'subscriptions';
    const url = 'https://console.redhat.com/api/subscriptions/v1/openapi.json';
    mockFetchBundleInfo.mockResolvedValue([
      { frontendName: 'subscriptions', url, bundleLabels: ['ansible'] },
      {
        frontendName: 'subscriptions',
        url,
        bundleLabels: ['subscriptions-services'],
      },
      {
        frontendName: 'other',
        url: 'https://console.redhat.com/api/other/v1/openapi.json',
        bundleLabels: ['ansible'],
      },
    ]);
    mockFetchBundles.mockResolvedValue([]);
    render(
      <IntlProvider locale="en">
        <APIPanel setNewActionTitle={mockSetNewActionTitle} />
      </IntlProvider>
    );
    expect(
      await screen.findByRole('link', { name: 'Subscriptions v1' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Subscription Services' })
    ).toHaveAttribute('aria-pressed', 'true');
    expect(
      screen.queryByRole('link', { name: 'Other v1' })
    ).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'All' }));
    expect(screen.getByRole('link', { name: 'Other v1' })).toBeInTheDocument();
  });

  it('defaults to the current product and keeps All during search', async () => {
    mockFetchBundleInfo.mockResolvedValue([
      {
        bundleLabels: ['insights'],
        frontendName: 'advisor',
        url: 'https://console.redhat.com/api/advisor/v1/openapi.json',
      },
      {
        bundleLabels: ['ansible'],
        frontendName: 'automation',
        url: 'https://console.redhat.com/api/automation/v1/openapi.json',
      },
    ]);
    mockFetchBundles.mockResolvedValue([
      { id: 'insights', title: 'RHEL', navItems: [] },
      { id: 'ansible', title: 'Ansible', navItems: [] },
    ]);
    render(
      <IntlProvider locale="en">
        <APIPanel setNewActionTitle={mockSetNewActionTitle} />
      </IntlProvider>
    );
    await waitFor(() =>
      expect(screen.getByText('Advisor v1')).toBeInTheDocument()
    );
    expect(screen.getByRole('button', { name: 'RHEL' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    expect(screen.queryByText('Automation v1')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'All' }));
    expect(screen.getByText('Automation v1')).toBeInTheDocument();
    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: 'advisor' },
    });
    expect(screen.getByRole('button', { name: 'All' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
  });

  it('renders without crashing', async () => {
    mockFetchBundleInfo.mockResolvedValue([]);
    mockFetchBundles.mockResolvedValue([]);

    render(
      <IntlProvider locale="en" defaultLocale="en">
        <APIPanel setNewActionTitle={mockSetNewActionTitle} />
      </IntlProvider>
    );

    // Wait for the empty state message
    await waitFor(() => {
      expect(
        screen.getByText(/No API documentation found matching your criteria/i)
      ).toBeInTheDocument();
    });
  });

  it('capitalizes API names correctly and strips API suffix', async () => {
    mockFetchBundleInfo.mockResolvedValue([
      {
        bundleLabels: ['insights'],
        frontendName: 'advisor api',
        url: 'https://developers.redhat.com/api-catalog/api/advisor',
      },
      {
        bundleLabels: ['insights'],
        frontendName: 'notifications',
        url: 'https://developers.redhat.com/api-catalog/api/notifications/v1',
      },
    ]);

    mockFetchBundles.mockResolvedValue([
      { id: 'insights', title: 'RHEL', navItems: [] },
    ]);

    render(
      <IntlProvider locale="en" defaultLocale="en">
        <APIPanel setNewActionTitle={mockSetNewActionTitle} />
      </IntlProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Advisor')).toBeInTheDocument();
    });

    expect(screen.getByText('Notifications v1')).toBeInTheDocument();
  });

  it('shows different versions separately', async () => {
    mockFetchBundleInfo.mockResolvedValue([
      {
        bundleLabels: ['insights'],
        frontendName: 'notifications',
        url: 'https://developers.redhat.com/api-catalog/api/notifications/v1',
      },
      {
        bundleLabels: ['insights'],
        frontendName: 'notifications',
        url: 'https://developers.redhat.com/api-catalog/api/notifications/v2',
      },
      {
        bundleLabels: ['insights'],
        frontendName: 'landing',
        url: 'https://console.redhat.com/api/lightwell/v0.1/openapi.json',
      },
    ]);

    mockFetchBundles.mockResolvedValue([
      { id: 'insights', title: 'RHEL', navItems: [] },
    ]);

    render(
      <IntlProvider locale="en" defaultLocale="en">
        <APIPanel setNewActionTitle={mockSetNewActionTitle} />
      </IntlProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Notifications v1')).toBeInTheDocument();
    });

    expect(
      screen.getByRole('link', { name: 'Notifications v1' })
    ).toHaveAttribute(
      'href',
      'https://console.redhat.com/docs/api/notifications/v1'
    );
    expect(
      screen.getByRole('link', { name: 'Notifications v2' })
    ).toHaveAttribute(
      'href',
      'https://console.redhat.com/docs/api/notifications/v2'
    );
    expect(
      screen.getByRole('link', { name: 'Lightwell v0.1' })
    ).toHaveAttribute(
      'href',
      'https://console.redhat.com/docs/api/lightwell/v0.1'
    );
    expect(screen.getByText(/API Documentation \(3\)/i)).toBeInTheDocument();
  });

  it('handles APIs without version numbers', async () => {
    mockFetchBundleInfo.mockResolvedValue([
      {
        bundleLabels: ['insights'],
        frontendName: 'advisor api',
        url: 'https://developers.redhat.com/api-catalog/api/advisor',
      },
    ]);

    mockFetchBundles.mockResolvedValue([
      { id: 'insights', title: 'RHEL', navItems: [] },
    ]);

    render(
      <IntlProvider locale="en" defaultLocale="en">
        <APIPanel setNewActionTitle={mockSetNewActionTitle} />
      </IntlProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Advisor')).toBeInTheDocument();
    });

    // Should not have a version suffix
    expect(screen.queryByText(/Advisor v/)).not.toBeInTheDocument();
  });

  it('keeps different spec URLs even when their display names match', async () => {
    mockFetchBundleInfo.mockResolvedValue([
      {
        frontendName: 'landing',
        bundleLabels: ['insights'],
        url: 'https://console.redhat.com/api/inventory/v1/openapi.json',
      },
      {
        frontendName: 'landing',
        bundleLabels: ['openshift'],
        url: 'https://console.stage.redhat.com/api/inventory/v1/openapi.json',
      },
    ]);
    mockFetchBundles.mockResolvedValue([]);
    render(
      <IntlProvider locale="en" defaultLocale="en">
        <APIPanel setNewActionTitle={mockSetNewActionTitle} />
      </IntlProvider>
    );
    fireEvent.click(screen.getByRole('button', { name: 'All' }));
    await waitFor(() =>
      expect(screen.getAllByText('Inventory v1')).toHaveLength(2)
    );
    expect(screen.getByText(/API Documentation \(2\)/i)).toBeInTheDocument();
  });

  it('uses a readable frontend name for unrecognized URLs while grouping by URL', async () => {
    const url = 'https://developers.redhat.com/api-catalog/provisioning';
    mockFetchBundleInfo.mockResolvedValue([
      { frontendName: 'Provisioning API', url, bundleLabels: ['insights'] },
      { frontendName: 'Provisioning API', url, bundleLabels: ['openshift'] },
      {
        frontendName: 'Provisioning API',
        url: `${url}-other`,
        bundleLabels: ['ansible'],
      },
    ]);
    mockFetchBundles.mockResolvedValue([]);
    render(
      <IntlProvider locale="en" defaultLocale="en">
        <APIPanel setNewActionTitle={mockSetNewActionTitle} />
      </IntlProvider>
    );
    fireEvent.click(screen.getByRole('button', { name: 'All' }));
    const links = await screen.findAllByRole('link', { name: 'Provisioning' });
    expect(links).toHaveLength(2);
    expect(links[0]).toHaveAttribute(
      'href',
      'https://console.redhat.com/docs/api'
    );
    const row = links[0].closest('li') as HTMLElement;
    expect(within(row).getByText('RHEL')).toBeInTheDocument();
    expect(within(row).getByText('OpenShift')).toBeInTheDocument();
    expect(screen.getByText(/API Documentation \(2\)/i)).toBeInTheDocument();
  });

  it('handles acronyms correctly', async () => {
    mockFetchBundleInfo.mockResolvedValue([
      {
        bundleLabels: ['iam'],
        frontendName: 'rbac',
        url: 'https://developers.redhat.com/api-catalog/api/rbac/v1',
      },
    ]);

    mockFetchBundles.mockResolvedValue([
      { id: 'iam', title: 'Identity & Access Management', navItems: [] },
    ]);

    render(
      <IntlProvider locale="en" defaultLocale="en">
        <APIPanel setNewActionTitle={mockSetNewActionTitle} />
      </IntlProvider>
    );
    fireEvent.click(screen.getByRole('button', { name: 'All' }));

    await waitFor(() => {
      expect(screen.getByText('RBAC v1')).toBeInTheDocument();
    });
  });

  it('strips various API suffix formats', async () => {
    mockFetchBundleInfo.mockResolvedValue([
      {
        bundleLabels: ['insights'],
        frontendName: 'notifications api',
        url: 'https://developers.redhat.com/api-catalog/api/notifications/v1',
      },
      {
        bundleLabels: ['insights'],
        frontendName: 'sources APIs',
        url: 'https://developers.redhat.com/api-catalog/api/sources/v2',
      },
      {
        bundleLabels: ['insights'],
        frontendName: 'advisor API  ',
        url: 'https://developers.redhat.com/api-catalog/api/advisor/v3',
      },
    ]);

    mockFetchBundles.mockResolvedValue([
      { id: 'insights', title: 'RHEL', navItems: [] },
    ]);

    render(
      <IntlProvider locale="en" defaultLocale="en">
        <APIPanel setNewActionTitle={mockSetNewActionTitle} />
      </IntlProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Notifications v1')).toBeInTheDocument();
    });

    // Verify "APIs" (plural) is also stripped
    expect(screen.getByText('Sources v2')).toBeInTheDocument();

    // Verify trailing whitespace is handled
    expect(screen.getByText('Advisor v3')).toBeInTheDocument();
  });

  it('handles hyphenated and underscored names correctly', async () => {
    mockFetchBundleInfo.mockResolvedValue([
      {
        bundleLabels: ['insights'],
        frontendName: 'virtual-assistant api',
        url: 'https://developers.redhat.com/api-catalog/api/virtual-assistant/v1',
      },
      {
        bundleLabels: ['insights'],
        frontendName: 'user_access api',
        url: 'https://developers.redhat.com/api-catalog/api/user_access/v2',
      },
      {
        bundleLabels: ['insights'],
        frontendName: 'cost-management',
        url: 'https://developers.redhat.com/api-catalog/api/cost-management',
      },
    ]);

    mockFetchBundles.mockResolvedValue([
      { id: 'insights', title: 'RHEL', navItems: [] },
    ]);

    render(
      <IntlProvider locale="en" defaultLocale="en">
        <APIPanel setNewActionTitle={mockSetNewActionTitle} />
      </IntlProvider>
    );

    await waitFor(() => {
      // Hyphenated words should be capitalized with hyphens preserved
      expect(screen.getByText('Virtual-Assistant v1')).toBeInTheDocument();
    });

    // Underscored words should be capitalized with underscores preserved
    expect(screen.getByText('User_Access v2')).toBeInTheDocument();

    // No version in URL
    expect(screen.getByText('Cost-Management')).toBeInTheDocument();
  });
});

describe('APIPanel search', () => {
  const mockSetNewActionTitle = jest.fn();

  const sampleBundleInfo = [
    {
      bundleLabels: ['insights'],
      frontendName: 'notifications',
      url: 'https://developers.redhat.com/api-catalog/api/notifications/v1',
    },
    {
      bundleLabels: ['insights'],
      frontendName: 'advisor',
      url: 'https://developers.redhat.com/api-catalog/api/advisor/v2',
    },
    {
      bundleLabels: ['openshift'],
      frontendName: 'cost-management',
      url: 'https://developers.redhat.com/api-catalog/api/cost-management/v1',
    },
  ];

  const sampleBundles = [
    { id: 'insights', title: 'RHEL', navItems: [] },
    { id: 'openshift', title: 'OpenShift', navItems: [] },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    mockBundleId = 'insights';
    jest.useFakeTimers();
    mockQuery.mockReset();
    mockQuery.mockResolvedValue([]);
    mockFetchBundleInfo.mockResolvedValue(sampleBundleInfo);
    mockFetchBundles.mockResolvedValue(sampleBundles);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('indexes distinct services owned by one frontend and merges only identical URLs', async () => {
    const inventory =
      'https://console.redhat.com/api/inventory/v1/openapi.json';
    const compliance =
      'https://console.redhat.com/api/compliance/v1/openapi.json';
    mockFetchBundleInfo.mockResolvedValue([
      { frontendName: 'landing', url: inventory, bundleLabels: ['insights'] },
      { frontendName: 'landing', url: compliance, bundleLabels: ['openshift'] },
      {
        frontendName: 'other-owner',
        url: inventory,
        bundleLabels: ['ansible', 'insights'],
      },
    ]);
    mockFetchBundles.mockResolvedValue([
      ...sampleBundles,
      { id: 'ansible', title: 'Ansible', navItems: [] },
    ]);
    mockQuery.mockImplementation(async (term: string) => {
      const calls = mockUseOramaSearch.mock.calls;
      const docs = calls[calls.length - 1][0];
      return docs
        .filter((doc) => doc.name.includes(term.toLowerCase()))
        .map((document) => ({ document }));
    });
    render(
      <IntlProvider locale="en" defaultLocale="en">
        <APIPanel setNewActionTitle={mockSetNewActionTitle} />
      </IntlProvider>
    );
    fireEvent.click(screen.getByRole('button', { name: 'All' }));
    const inventoryLink = await screen.findByRole('link', {
      name: 'Inventory v1',
    });
    const complianceLink = screen.getByRole('link', { name: 'Compliance v1' });
    expect(inventoryLink).toHaveAttribute(
      'href',
      'https://console.redhat.com/docs/api/inventory/v1'
    );
    expect(complianceLink).toHaveAttribute(
      'href',
      'https://console.redhat.com/docs/api/compliance/v1'
    );
    const inventoryRow = inventoryLink.closest('li') as HTMLElement;
    const complianceRow = complianceLink.closest('li') as HTMLElement;
    expect(within(inventoryRow).getByText('RHEL')).toBeInTheDocument();
    expect(within(inventoryRow).getByText('Ansible')).toBeInTheDocument();
    expect(within(complianceRow).getByText('OpenShift')).toBeInTheDocument();
    expect(within(complianceRow).queryByText('RHEL')).not.toBeInTheDocument();
    expect(screen.getByText(/API Documentation \(2\)/i)).toBeInTheDocument();

    const input = screen.getByPlaceholderText('Search API documentation');
    for (const term of ['inventory', 'compliance']) {
      fireEvent.change(input, { target: { value: term } });
      act(() => jest.advanceTimersByTime(500));
      await waitFor(() => {
        expect(
          screen.getByText(/API Documentation \(1\)/i)
        ).toBeInTheDocument();
        expect(
          screen.getByRole('link', { name: new RegExp(`^${term} v1$`, 'i') })
        ).toBeInTheDocument();
      });
    }
  });

  it('renders search input', async () => {
    render(
      <IntlProvider locale="en" defaultLocale="en">
        <APIPanel setNewActionTitle={mockSetNewActionTitle} />
      </IntlProvider>
    );

    await waitFor(() => {
      expect(
        screen.getByPlaceholderText('Search API documentation')
      ).toBeInTheDocument();
    });
  });

  it('calls query with debounced search text', async () => {
    render(
      <IntlProvider locale="en" defaultLocale="en">
        <APIPanel setNewActionTitle={mockSetNewActionTitle} />
      </IntlProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Notifications v1')).toBeInTheDocument();
    });

    const searchInput = screen.getByPlaceholderText('Search API documentation');
    fireEvent.change(searchInput, { target: { value: 'notif' } });

    expect(mockQuery).not.toHaveBeenCalled();

    act(() => {
      jest.advanceTimersByTime(500);
    });

    await waitFor(() => {
      expect(mockQuery).toHaveBeenCalledWith('notif', { limit: 3 });
    });
  });

  it('filters all search matches before paginating by product', async () => {
    mockFetchBundleInfo.mockResolvedValue([
      ...Array.from({ length: 10 }, (_, index) => ({
        bundleLabels: ['openshift'],
        frontendName: `match-${index}`,
        url: `https://console.redhat.com/api/match-${index}/v1/openapi.json`,
      })),
      {
        bundleLabels: ['rhel'],
        frontendName: 'match-in-scope',
        url: 'https://console.redhat.com/api/match-in-scope/v1/openapi.json',
      },
    ]);
    mockQuery.mockImplementation(
      async (_term: string, options?: { limit?: number }) => {
        const calls = mockUseOramaSearch.mock.calls;
        const docs = calls[calls.length - 1][0];
        return docs
          .slice(0, options?.limit ?? 10)
          .map((document) => ({ document }));
      }
    );

    render(
      <IntlProvider locale="en" defaultLocale="en">
        <APIPanel setNewActionTitle={mockSetNewActionTitle} />
      </IntlProvider>
    );
    await screen.findByRole('link', { name: 'Match-In-Scope v1' });
    fireEvent.change(screen.getByPlaceholderText('Search API documentation'), {
      target: { value: 'match' },
    });
    act(() => jest.advanceTimersByTime(500));
    await waitFor(() => {
      expect(mockQuery).toHaveBeenCalledWith('match', { limit: 11 });
      expect(screen.getByText(/API Documentation \(1\)/i)).toBeInTheDocument();
      expect(
        screen.getByRole('link', { name: 'Match-In-Scope v1' })
      ).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: 'All' }));
    expect(screen.getByText(/API Documentation \(11\)/i)).toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: 'Match-In-Scope v1' })
    ).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /next page/i }));
    expect(
      screen.getByRole('link', { name: 'Match-In-Scope v1' })
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'RHEL' }));
    expect(screen.getByText(/API Documentation \(1\)/i)).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Match-In-Scope v1' })
    ).toBeInTheDocument();
  });

  it('displays search results when query returns matches', async () => {
    mockQuery.mockResolvedValue([
      {
        id: '1',
        score: 0.9,
        document: {
          name: 'notifications',
          displayName: 'Notifications v1',
          services: ['RHEL'],
          bundleLabels: ['insights'],
          url: 'https://developers.redhat.com/api-catalog/api/notifications/v1',
        },
      },
    ]);

    render(
      <IntlProvider locale="en" defaultLocale="en">
        <APIPanel setNewActionTitle={mockSetNewActionTitle} />
      </IntlProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Notifications v1')).toBeInTheDocument();
    });

    const searchInput = screen.getByPlaceholderText('Search API documentation');
    fireEvent.change(searchInput, { target: { value: 'notif' } });

    act(() => {
      jest.advanceTimersByTime(500);
    });

    await waitFor(() => {
      expect(screen.getByText('Notifications v1')).toBeInTheDocument();
      expect(screen.getByText(/API Documentation \(1\)/i)).toBeInTheDocument();
    });
  });

  it('shows empty state when search returns no results', async () => {
    mockQuery.mockResolvedValue([]);

    render(
      <IntlProvider locale="en" defaultLocale="en">
        <APIPanel setNewActionTitle={mockSetNewActionTitle} />
      </IntlProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Notifications v1')).toBeInTheDocument();
    });

    const searchInput = screen.getByPlaceholderText('Search API documentation');
    fireEvent.change(searchInput, { target: { value: 'zzzznonexistent' } });

    act(() => {
      jest.advanceTimersByTime(500);
    });

    await waitFor(() => {
      expect(
        screen.getByText(/No API documentation found matching your criteria/i)
      ).toBeInTheDocument();
    });
  });

  it('shows all items when search is cleared', async () => {
    mockQuery.mockResolvedValue([
      {
        id: '1',
        score: 0.9,
        document: {
          name: 'notifications',
          displayName: 'Notifications v1',
          services: ['RHEL'],
          bundleLabels: ['insights'],
          url: 'https://developers.redhat.com/api-catalog/api/notifications/v1',
        },
      },
    ]);

    render(
      <IntlProvider locale="en" defaultLocale="en">
        <APIPanel setNewActionTitle={mockSetNewActionTitle} />
      </IntlProvider>
    );
    fireEvent.click(screen.getByRole('button', { name: 'All' }));

    await waitFor(() => {
      expect(screen.getByText(/API Documentation \(3\)/i)).toBeInTheDocument();
    });

    const searchInput = screen.getByPlaceholderText('Search API documentation');
    fireEvent.change(searchInput, { target: { value: 'notif' } });

    act(() => {
      jest.advanceTimersByTime(500);
    });

    await waitFor(() => {
      expect(screen.getByText(/API Documentation \(1\)/i)).toBeInTheDocument();
    });

    fireEvent.change(searchInput, { target: { value: '' } });

    act(() => {
      jest.advanceTimersByTime(500);
    });

    await waitFor(() => {
      expect(screen.getByText(/API Documentation \(3\)/i)).toBeInTheDocument();
    });
  });

  it('filters search results by bundle toggle', async () => {
    mockQuery.mockResolvedValue([
      {
        id: '1',
        score: 0.9,
        document: {
          name: 'notifications',
          displayName: 'Notifications v1',
          services: ['RHEL'],
          bundleLabels: ['insights'],
          url: 'https://developers.redhat.com/api-catalog/api/notifications/v1',
        },
      },
      {
        id: '2',
        score: 0.7,
        document: {
          name: 'cost-management',
          displayName: 'Cost-Management v1',
          services: ['OpenShift'],
          bundleLabels: ['openshift'],
          url: 'https://developers.redhat.com/api-catalog/api/cost-management/v1',
        },
      },
    ]);

    render(
      <IntlProvider locale="en" defaultLocale="en">
        <APIPanel setNewActionTitle={mockSetNewActionTitle} />
      </IntlProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Notifications v1')).toBeInTheDocument();
    });

    // Activate bundle toggle (mocked as "insights" → display name "RHEL")
    const bundleToggle = screen.getByRole('button', { name: 'RHEL' });
    fireEvent.click(bundleToggle);

    // Search while bundle filter is active
    const searchInput = screen.getByPlaceholderText('Search API documentation');
    fireEvent.change(searchInput, { target: { value: 'management' } });

    act(() => {
      jest.advanceTimersByTime(500);
    });

    // Search returned both, but bundle filter keeps only the RHEL one
    await waitFor(() => {
      expect(screen.getByText(/API Documentation \(1\)/i)).toBeInTheDocument();
    });
    expect(screen.getByText('Notifications v1')).toBeInTheDocument();
    expect(screen.queryByText('Cost-Management v1')).not.toBeInTheDocument();
  });

  it('calls setNewActionTitle on search change', async () => {
    render(
      <IntlProvider locale="en" defaultLocale="en">
        <APIPanel setNewActionTitle={mockSetNewActionTitle} />
      </IntlProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Notifications v1')).toBeInTheDocument();
    });

    const searchInput = screen.getByPlaceholderText('Search API documentation');
    fireEvent.change(searchInput, { target: { value: 'test' } });

    expect(mockSetNewActionTitle).toHaveBeenCalledWith('test');
  });
});

describe('getConsoleBaseUrl', () => {
  it('returns production URL for prod environment', () => {
    expect(getConsoleBaseUrl('prod')).toBe('https://console.redhat.com');
  });

  it('returns stage URL for stage environment', () => {
    expect(getConsoleBaseUrl('stage')).toBe('https://console.stage.redhat.com');
  });

  it('returns stage URL for frhStage environment', () => {
    expect(getConsoleBaseUrl('frhStage')).toBe(
      'https://console.stage.redhat.com'
    );
  });

  it('returns production URL for qa environment (default)', () => {
    expect(getConsoleBaseUrl('qa')).toBe('https://console.redhat.com');
  });

  it('returns production URL for ci environment (default)', () => {
    expect(getConsoleBaseUrl('ci')).toBe('https://console.redhat.com');
  });
});

describe('convertToConsoleDocsUrl', () => {
  it.each([
    'inventory/v1',
    'compliance/v1',
    'compliance/v2',
    'rhsm-subscriptions/v1',
    'rhsm-subscriptions/v2',
    'lightwell/v0.1',
    'insights/v1',
    'content-sources/v1',
    'export/v1',
    'ingress/v1',
    'notifications/v1',
    'notifications/v2',
    'notifications/v2.0',
    'advisor',
  ])('maps %s to the Console service and version', (spec) => {
    expect(
      convertToConsoleDocsUrl(
        `https://console.redhat.com/api/${spec}/openapi.json`,
        'stage'
      )
    ).toBe(`https://console.stage.redhat.com/docs/api/${spec}`);
  });

  it('uses the catalog when a URL cannot be resolved', () => {
    expect(convertToConsoleDocsUrl('invalid', 'prod')).toBe(
      'https://console.redhat.com/docs/api'
    );
    expect(
      convertToConsoleDocsUrl(
        'https://developers.redhat.com/api-catalog/provisioning',
        'prod'
      )
    ).toBe('https://console.redhat.com/docs/api');
  });
});
