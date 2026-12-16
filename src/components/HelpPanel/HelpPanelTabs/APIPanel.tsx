import React, { Suspense, useEffect, useMemo, useState } from 'react';
import {
  Button,
  Content,
  DataList,
  DataListCell,
  DataListItem,
  DataListItemCells,
  DataListItemRow,
  Flex,
  FlexItem,
  Label,
  Pagination,
  PaginationProps,
  SearchInput,
  Spinner,
  Stack,
  StackItem,
  ToggleGroup,
  ToggleGroupItem,
  Toolbar,
  ToolbarContent,
  ToolbarItem,
} from '@patternfly/react-core';
import { useChrome } from '@redhat-cloud-services/frontend-components/useChrome';
import { useIntl } from 'react-intl';
import useOramaSearch from 'chrome/search/useOramaSearch';
import messages from '../../../Messages';
import {
  fetchBundleInfo,
  fetchBundles,
} from '../../../utils/fetchBundleInfoAPI';
import { getBundleDisplayName } from '../../../utils/bundleUtils';
import { hasBundleScope, matchesBundle } from './bundleScope';
import useNavigateKeepPanel from '../../../hooks/useNavigateKeepPanel';

interface APIDoc {
  name: string;
  displayName: string; // Formatted name with version (e.g., "Notifications v1.0")
  services: string[];
  bundleLabels: string[];
  url: string;
}

// Catalog URLs identify the service and version in /api/<service>/<version>/...
const parseApiUrl = (
  url: string
): { name: string; version?: string } | null => {
  try {
    const match = new URL(url).pathname.match(
      /\/api\/([^/]+)(?:\/(v\d+(?:\.\d+)*)(?=\/|$))?/i
    );
    return match ? { name: match[1], version: match[2] } : null;
  } catch {
    return null;
  }
};

/**
 * Common acronyms in API names that should be fully uppercased
 */
const KNOWN_ACRONYMS = new Set([
  'api',
  'apis',
  'rbac',
  'iam',
  'sso',
  'ui',
  'cli',
  'sdk',
  'rest',
  'http',
  'https',
  'json',
  'xml',
  'html',
  'css',
  'url',
]);

/**
 * Capitalizes the first letter of each word in a string
 * Handles known acronyms (like "API", "RBAC") by uppercasing them entirely
 * Handles hyphenated and underscored names (e.g., "virtual-assistant" → "Virtual-Assistant")
 * @param str - The string to capitalize
 * @returns Capitalized string
 */
const capitalizeWords = (str: string): string => {
  // Split into tokens that include both word segments and delimiters (spaces, hyphens, underscores)
  // Regex captures: words (one or more non-delimiter chars) OR delimiters
  const tokens = str.match(/([^\s\-_]+)|[\s\-_]/g) || [];

  return tokens
    .map((token) => {
      // If it's a delimiter (space, hyphen, underscore), return as-is
      if (/^[\s\-_]$/.test(token)) {
        return token;
      }

      const lowerToken = token.toLowerCase();

      // Check if it's a known acronym
      if (KNOWN_ACRONYMS.has(lowerToken)) {
        return token.toUpperCase();
      }

      // Preserve already all-uppercase words (acronyms not in our list)
      if (token === token.toUpperCase() && token.length > 1) {
        return token;
      }

      // Capitalize first letter, lowercase the rest
      return token.charAt(0).toUpperCase() + token.slice(1).toLowerCase();
    })
    .join('');
};

/**
 * Removes common API-related suffixes from the name
 * @param name - The raw API name from backend (e.g., "advisor api", "notifications")
 * @returns Name without API suffix (e.g., "advisor", "notifications")
 */
const stripApiSuffix = (name: string): string => {
  // Remove "api", "apis" suffix (case insensitive, with optional trailing whitespace)
  return name.replace(/\s*(api|apis)\s*$/i, '').trim();
};

/**
 * Formats the API name with capitalization and version number
 * @param name - The service name from the catalog URL
 * @param version - The complete version from the catalog URL, if present
 * @returns Formatted display name (e.g., "Notifications v1.0", "Advisor v1.0")
 */
const formatApiDisplayName = (name: string, version?: string): string => {
  const nameWithoutApiSuffix = stripApiSuffix(name);
  const capitalizedName = capitalizeWords(nameWithoutApiSuffix);
  return version ? `${capitalizedName} ${version}` : capitalizedName;
};

/**
 * Gets the base console URL based on the current environment
 * Uses Chrome API's getEnvironment() to determine environment
 * @param environment - Environment string from chrome.getEnvironment() ('prod', 'stage', 'qa', etc.)
 * @returns Base console URL (e.g., "https://console.redhat.com" or "https://console.stage.redhat.com")
 */
export const getConsoleBaseUrl = (environment: string): string => {
  // Stage environments (including frhStage for federal stage)
  if (environment === 'stage' || environment === 'frhStage') {
    return 'https://console.stage.redhat.com';
  }

  // Production (prod and all other environments default to production console)
  return 'https://console.redhat.com';
};

/**
 * Converts backend API URL to console docs URL (environment-aware)
 * @param url - The catalog spec URL
 * @param environment - Environment string from chrome.getEnvironment()
 * @returns Console API docs URL
 */
export const convertToConsoleDocsUrl = (
  url: string,
  environment: string
): string => {
  const baseUrl = getConsoleBaseUrl(environment);
  const api = parseApiUrl(url);
  if (!api) return `${baseUrl}/docs/api`;

  const version = api.version ? `/${api.version.toLowerCase()}` : '';
  return `${baseUrl}/docs/api/${api.name.toLowerCase()}${version}`;
};

const useDebounce = (value: string, delay: number) => {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debouncedValue;
};

const API_SEARCH_SCHEMA = {
  name: 'string' as const,
  displayName: 'string' as const,
  services: 'string[]' as const,
};

const mapBundleInfoWithTitles = async (): Promise<APIDoc[]> => {
  try {
    const [bundleInfoList, bundles] = await Promise.all([
      fetchBundleInfo(),
      fetchBundles(),
    ]);

    const mapped = bundleInfoList.map((bundleInfo) => {
      const services = bundleInfo.bundleLabels.map((bundleLabel) => {
        const matchingBundle = bundles.find(
          (bundle) => bundle.id === bundleLabel
        );
        return (
          getBundleDisplayName(bundleLabel, {
            fallbackTitle: matchingBundle?.title,
          }) ?? bundleLabel
        );
      });

      const api = parseApiUrl(bundleInfo.url);
      const name = api?.name ?? bundleInfo.frontendName;
      return {
        name,
        displayName: formatApiDisplayName(name, api?.version),
        services,
        bundleLabels: bundleInfo.bundleLabels,
        url: bundleInfo.url,
      };
    });

    // Only identical spec URLs describe the same catalog entry.
    const byUrl = new Map<string, APIDoc>();
    for (const doc of mapped) {
      const existing = byUrl.get(doc.url);
      if (existing) {
        const mergedServices = [
          ...new Set([...existing.services, ...doc.services]),
        ];
        byUrl.set(doc.url, {
          ...existing,
          services: mergedServices,
          bundleLabels: [
            ...new Set([...existing.bundleLabels, ...doc.bundleLabels]),
          ],
        });
      } else {
        byUrl.set(doc.url, doc);
      }
    }
    return Array.from(byUrl.values());
  } catch (error) {
    console.error('Error mapping bundle info with titles:', error);
    return [];
  }
};

const APIResourceItem: React.FC<{ resource: APIDoc }> = ({ resource }) => {
  const chrome = useChrome();
  const navigateKeepPanel = useNavigateKeepPanel();

  const environment = chrome.getEnvironment();
  const fullUrl = convertToConsoleDocsUrl(resource.url, environment);

  const path = (() => {
    try {
      const url = new URL(fullUrl);
      return `${url.pathname}${url.search}${url.hash}`;
    } catch {
      return fullUrl;
    }
  })();

  const handleClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    event.preventDefault();
    navigateKeepPanel(path);
  };

  return (
    <Flex
      alignItems={{ default: 'alignItemsFlexStart' }}
      spaceItems={{ default: 'spaceItemsSm' }}
    >
      <FlexItem flex={{ default: 'flex_1' }}>
        <Flex
          direction={{ default: 'row' }}
          spaceItems={{ default: 'spaceItemsLg' }}
          alignItems={{ default: 'alignItemsCenter' }}
          justifyContent={{ default: 'justifyContentSpaceBetween' }}
        >
          <FlexItem>
            <Button
              variant="link"
              component="a"
              href={path}
              onClick={handleClick}
              isInline
              className="pf-v6-u-text-align-left pf-v6-u-p-0"
            >
              {resource.displayName}
            </Button>
          </FlexItem>
          <FlexItem>
            <Flex spaceItems={{ default: 'spaceItemsXs' }}>
              {resource.services.map((service, index) => (
                <FlexItem key={index}>
                  <Label color="grey" variant="filled" isCompact>
                    {service}
                  </Label>
                </FlexItem>
              ))}
            </Flex>
          </FlexItem>
        </Flex>
      </FlexItem>
    </Flex>
  );
};

const APIPanelContent: React.FC<{
  setNewActionTitle: (title: string) => void;
}> = ({ setNewActionTitle }) => {
  const intl = useIntl();
  const chrome = useChrome();
  const navigateKeepPanel = useNavigateKeepPanel();
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [apiDocs, setApiDocs] = useState<APIDoc[]>([]);
  const [searchText, setSearchText] = useState('');
  const [searchResults, setSearchResults] = useState<APIDoc[] | null>(null);

  const debouncedSearchText = useDebounce(searchText, 500);

  useEffect(() => {
    const loadApiDocs = async () => {
      const docs = await mapBundleInfoWithTitles();
      setApiDocs(docs);
    };

    loadApiDocs();
  }, []);

  const { query, isReady } = useOramaSearch(apiDocs, API_SEARCH_SCHEMA);

  useEffect(() => {
    const trimmed = debouncedSearchText.trim();
    if (!trimmed) {
      setSearchResults(null);
      return;
    }
    if (!isReady) return;

    let cancelled = false;
    // Fetch all matches before product filtering and client-side pagination.
    query(trimmed, { limit: apiDocs.length })
      .then((results) => {
        if (!cancelled) {
          setSearchResults(results.map((r) => r.document));
        }
      })
      .catch(() => {
        if (!cancelled) {
          setSearchResults(null);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [apiDocs.length, debouncedSearchText, isReady, query]);

  const {
    bundleId = '',
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
  } = chrome.getBundleData?.() || {};
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore
  const availableBundles = chrome.getAvailableBundles?.() || [];

  const displayBundleName =
    getBundleDisplayName(bundleId, {
      fallbackTitle: availableBundles.find((b) => b.id === bundleId)?.title,
    }) ?? bundleId;

  const isHomePage = !hasBundleScope(bundleId, availableBundles);
  const [activeToggle, setActiveToggle] = useState<string>(
    isHomePage ? 'all' : 'bundle'
  );

  useEffect(() => {
    setPage(1);
  }, [searchText, activeToggle]);

  const baseResources = searchResults ?? apiDocs;

  const filteredResources = useMemo(() => {
    if (activeToggle === 'bundle' && !isHomePage) {
      return baseResources.filter((resource) =>
        resource.bundleLabels.some((label) => matchesBundle(label, bundleId))
      );
    }
    return baseResources;
  }, [activeToggle, isHomePage, bundleId, baseResources]);

  const paginatedResources = useMemo(() => {
    const startIndex = (page - 1) * perPage;
    return filteredResources.slice(startIndex, startIndex + perPage);
  }, [filteredResources, page, perPage]);

  const handleSetPage: PaginationProps['onSetPage'] = (_event, newPage) => {
    setPage(newPage);
  };

  const handlePerPageSelect: PaginationProps['onPerPageSelect'] = (
    _event,
    newPerPage,
    newPage
  ) => {
    setPerPage(newPerPage);
    setPage(newPage);
  };

  const handleToggleChange = (
    _event:
      | React.MouseEvent<MouseEvent>
      | React.KeyboardEvent<Element>
      | MouseEvent,
    isSelected: boolean,
    value: string
  ) => {
    if (isSelected) {
      setActiveToggle(value);
    }
  };

  const handleSearchChange = (value: string) => {
    setSearchText(value);
    setNewActionTitle(value);
  };

  const handleSearchClear = () => {
    setSearchText('');
    setNewActionTitle('');
  };

  return (
    <Stack
      hasGutter
      className="pf-v6-u-h-100"
      data-ouia-component-id="help-panel-api-root"
    >
      <StackItem>
        <Content>
          {intl.formatMessage(messages.apiPanelDescription)}{' '}
          <Button
            variant="link"
            component="a"
            href="/docs/api"
            onClick={(event: React.MouseEvent<HTMLAnchorElement>) => {
              if (
                event.button !== 0 ||
                event.metaKey ||
                event.ctrlKey ||
                event.shiftKey ||
                event.altKey
              ) {
                return;
              }
              event.preventDefault();
              navigateKeepPanel('/docs/api');
            }}
            data-ouia-component-id="help-panel-api-docs-link"
            isInline
          >
            {intl.formatMessage(messages.apiDocumentationCatalogLinkText)}
          </Button>
        </Content>
      </StackItem>

      <StackItem>
        <SearchInput
          placeholder={intl.formatMessage(messages.apiSearchPlaceholder)}
          value={searchText}
          onChange={(_event, value) => handleSearchChange(value)}
          onClear={handleSearchClear}
          data-ouia-component-id="help-panel-api-search-input"
        />
      </StackItem>

      <StackItem>
        <Toolbar
          id="api-resources-results-toolbar"
          data-ouia-component-id="help-panel-api-results-toolbar"
        >
          <ToolbarContent>
            <ToolbarItem>
              <Content>
                {intl.formatMessage(messages.apiDocumentationCountLabel)} (
                {filteredResources.length})
              </Content>
            </ToolbarItem>
            <ToolbarItem>
              {!isHomePage && (
                <ToggleGroup
                  isCompact
                  aria-label="Filter by scope"
                  data-ouia-component-id="help-panel-api-scope-toggle"
                >
                  <ToggleGroupItem
                    text={intl.formatMessage(messages.allToggleText)}
                    buttonId="all-toggle"
                    isSelected={activeToggle === 'all'}
                    onChange={(event, isSelected) =>
                      handleToggleChange(event, isSelected, 'all')
                    }
                    data-ouia-component-id="help-panel-api-toggle-all"
                  />
                  <ToggleGroupItem
                    text={displayBundleName}
                    buttonId="bundle-toggle"
                    isSelected={activeToggle === 'bundle'}
                    onChange={(event, isSelected) =>
                      handleToggleChange(event, isSelected, 'bundle')
                    }
                    data-ouia-component-id="help-panel-api-toggle-bundle"
                  />
                </ToggleGroup>
              )}
            </ToolbarItem>
          </ToolbarContent>
        </Toolbar>
      </StackItem>

      <StackItem isFilled className="pf-v6-u-overflow-hidden">
        <div
          className="pf-v6-u-h-100 pf-v6-u-overflow-y-auto"
          data-ouia-component-id="help-panel-api-resources-list"
        >
          {paginatedResources.length > 0 ? (
            <DataList aria-label="API resources">
              {paginatedResources.map((resource) => (
                <DataListItem key={resource.url}>
                  <DataListItemRow>
                    <DataListItemCells
                      dataListCells={[
                        <DataListCell key="resource-content" isFilled>
                          <APIResourceItem resource={resource} />
                        </DataListCell>,
                      ]}
                    />
                  </DataListItemRow>
                </DataListItem>
              ))}
            </DataList>
          ) : (
            <Content>
              <p>{intl.formatMessage(messages.noApiDocsMessage)}</p>
            </Content>
          )}
        </div>
      </StackItem>

      {filteredResources.length > 0 && (
        <StackItem>
          <Pagination
            itemCount={filteredResources.length}
            perPage={perPage}
            page={page}
            onSetPage={handleSetPage}
            onPerPageSelect={handlePerPageSelect}
            isCompact
            data-ouia-component-id="help-panel-api-pagination"
          />
        </StackItem>
      )}
    </Stack>
  );
};

const APIPanel: React.FC<{
  setNewActionTitle: (title: string) => void;
}> = ({ setNewActionTitle }) => {
  return (
    <Suspense fallback={<Spinner size="lg" />}>
      <APIPanelContent setNewActionTitle={setNewActionTitle} />
    </Suspense>
  );
};

export default APIPanel;
