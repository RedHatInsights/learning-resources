import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import SearchPanel from './SearchPanel';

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
    { frontendName: 'RHEL API', url: '/api/rhel', bundleLabels: ['insights'] },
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
