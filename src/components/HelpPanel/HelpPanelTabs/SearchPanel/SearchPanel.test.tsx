import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import SearchPanel from './SearchPanel';
import fetchAllData from '../../../../utils/fetchAllData';

jest.mock('@redhat-cloud-services/frontend-components/useChrome', () => ({
  useChrome: () => ({
    getBundleData: () => ({ bundleId: 'insights' }),
    getAvailableBundles: () => [{ id: 'insights', title: 'RHEL' }],
    auth: { getUser: jest.fn() },
  }),
}));
jest.mock('../../../../utils/fetchAllData', () => ({
  __esModule: true,
  default: jest.fn().mockResolvedValue([
    {},
    [
      {
        metadata: {
          name: 'rhel',
          tags: [{ kind: 'bundle', value: 'insights' }],
        },
        spec: { displayName: 'RHEL result' },
      },
      {
        metadata: {
          name: 'other',
          tags: [{ kind: 'bundle', value: 'ansible' }],
        },
        spec: { displayName: 'Ansible result' },
      },
    ],
  ]),
}));
jest.mock('../../../../utils/fetchBundleInfoAPI', () => ({
  fetchBundleInfo: jest.fn().mockResolvedValue([
    { frontendName: 'RHEL API', url: '/api/rhel', bundleLabels: ['rhel'] },
    {
      frontendName: 'Ansible API',
      url: '/api/ansible',
      bundleLabels: ['ansible'],
    },
  ]),
  fetchBundles: jest.fn().mockResolvedValue([]),
}));
jest.mock('../../../../utils/serviceFavorites', () => ({
  fetchFavoritePages: jest.fn().mockResolvedValue([]),
  toggleFavoritePage: jest.fn(),
}));
jest.mock('./SearchResultItem', () => ({
  __esModule: true,
  default: ({ result }: { result: { title: string } }) => (
    <div>{result.title}</div>
  ),
}));

it('filters search results by product and retains All across searches', async () => {
  localStorage.clear();
  render(
    <IntlProvider locale="en">
      <SearchPanel setNewActionTitle={jest.fn()} />
    </IntlProvider>
  );
  const input = screen.getByRole('textbox');
  fireEvent.change(input, { target: { value: 'API' } });
  await waitFor(() => expect(screen.getByText('RHEL API')).toBeInTheDocument());
  expect(screen.getByRole('button', { name: 'RHEL' })).toHaveAttribute(
    'aria-pressed',
    'true'
  );
  expect(screen.getByText('RHEL result')).toBeInTheDocument();
  expect(screen.queryByText('Ansible API')).not.toBeInTheDocument();
  expect(screen.queryByText('Ansible result')).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'All' }));
  expect(screen.getByText('Ansible API')).toBeInTheDocument();
  fireEvent.change(input, { target: { value: '' } });
  expect(screen.getByRole('button', { name: 'All' })).toHaveAttribute(
    'aria-pressed',
    'true'
  );
  fireEvent.change(input, { target: { value: 'API' } });
  await waitFor(() =>
    expect(screen.getByText('Ansible API')).toBeInTheDocument()
  );
  expect(screen.getByRole('button', { name: 'All' })).toHaveAttribute(
    'aria-pressed',
    'true'
  );
});

it('saves the displayed scoped count and updates it when scope changes', async () => {
  localStorage.clear();
  render(
    <IntlProvider locale="en">
      <SearchPanel setNewActionTitle={jest.fn()} />
    </IntlProvider>
  );
  const input = screen.getByRole('textbox');
  fireEvent.change(input, { target: { value: 'API' } });
  await waitFor(() => expect(screen.getByText('RHEL API')).toBeInTheDocument());
  await waitFor(() =>
    expect(
      JSON.parse(localStorage.getItem('help-panel-recent-queries') || '[]')[0]
    ).toEqual({ query: 'API', resultCount: 2 })
  );
  fireEvent.click(screen.getByRole('button', { name: 'All' }));
  await waitFor(() =>
    expect(
      JSON.parse(localStorage.getItem('help-panel-recent-queries') || '[]')[0]
        .resultCount
    ).toBe(4)
  );
  fireEvent.change(input, { target: { value: '' } });
  expect(screen.getByText('4 results')).toBeInTheDocument();
});

it('records zero results when only another product matches', async () => {
  localStorage.clear();
  jest
    .mocked(fetchAllData)
    .mockResolvedValueOnce([{}, []] as never)
    .mockResolvedValueOnce([
      {},
      [
        {
          metadata: {
            name: 'ansible-only',
            tags: [{ kind: 'bundle', value: 'ansible' }],
          },
          spec: { displayName: 'Ansible only' },
        },
      ],
    ] as never);
  render(
    <IntlProvider locale="en">
      <SearchPanel setNewActionTitle={jest.fn()} />
    </IntlProvider>
  );
  const input = screen.getByRole('textbox');
  fireEvent.change(input, { target: { value: 'Ansible' } });
  await waitFor(() =>
    expect(screen.getByText('No results found')).toBeInTheDocument()
  );
  await waitFor(() =>
    expect(
      JSON.parse(localStorage.getItem('help-panel-recent-queries') || '[]')[0]
    ).toEqual({ query: 'Ansible', resultCount: 0 })
  );
  fireEvent.change(input, { target: { value: '' } });
  expect(screen.getByText('0 results')).toBeInTheDocument();
});

it('preserves the saved count when retrying a search fails', async () => {
  localStorage.clear();
  localStorage.setItem(
    'help-panel-recent-queries',
    JSON.stringify([{ query: 'API', resultCount: 7 }])
  );
  const error = jest
    .spyOn(console, 'error')
    .mockImplementation(() => undefined);
  jest
    .mocked(fetchAllData)
    .mockResolvedValueOnce([{}, []] as never)
    .mockRejectedValueOnce(new Error('catalog unavailable'));
  render(
    <IntlProvider locale="en">
      <SearchPanel setNewActionTitle={jest.fn()} />
    </IntlProvider>
  );
  fireEvent.click(screen.getByRole('button', { name: 'API' }));
  await waitFor(() =>
    expect(error).toHaveBeenCalledWith(
      'Failed to search data:',
      expect.any(Error)
    )
  );
  await waitFor(() =>
    expect(screen.getByText('No results found')).toBeInTheDocument()
  );
  fireEvent.click(screen.getByRole('button', { name: 'All' }));
  fireEvent.change(screen.getByRole('textbox'), { target: { value: '' } });
  expect(screen.getByText('7 results')).toBeInTheDocument();
  expect(
    JSON.parse(localStorage.getItem('help-panel-recent-queries') || '[]')
  ).toEqual([{ query: 'API', resultCount: 7 }]);
  error.mockRestore();
});
