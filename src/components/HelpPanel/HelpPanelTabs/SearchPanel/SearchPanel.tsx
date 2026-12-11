import React, { useEffect, useMemo, useRef, useState } from 'react';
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
  Stack,
  StackItem,
  ToggleGroup,
  ToggleGroupItem,
} from '@patternfly/react-core';
import { useIntl } from 'react-intl';
import { useChrome } from '@redhat-cloud-services/frontend-components/useChrome';
import messages from '../../../../Messages';
import fetchAllData from '../../../../utils/fetchAllData';
import {
  fetchBundleInfo,
  fetchBundles,
} from '../../../../utils/fetchBundleInfoAPI';
import {
  FavoritePage,
  fetchFavoritePages,
  toggleFavoritePage,
} from '../../../../utils/serviceFavorites';
import SearchResultItem, { SearchResult } from './SearchResultItem';
import SearchForm from './SearchForm';
import SearchResults, { scopeSearchResults } from './SearchResults';
import {
  hasBundleScope,
  matchesBundle,
  normalizeBundleId,
} from '../bundleScope';
import {
  RECOMMENDED_CONTENT_LIMIT,
  RecommendedItem,
  bundleRecommendedContent,
  defaultRecommendedContent,
} from './recommendedContentConfig';

// Debounce hook
const useDebounce = (value: string, delay: number) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};

/** Case-insensitive match: true if query appears in title, description, or tags */
const matchesQuery = (result: SearchResult, query: string): boolean => {
  const q = query.toLowerCase().trim();
  if (!q) return true;
  const title = (result.title ?? '').toLowerCase();
  const desc = (result.description ?? '').toLowerCase();
  const tags = (result.tags ?? []).join(' ').toLowerCase();
  return title.includes(q) || desc.includes(q) || tags.includes(q);
};

const SearchPanel = ({
  setNewActionTitle,
}: {
  setNewActionTitle: (title: string) => void;
}) => {
  const intl = useIntl();
  const chrome = useChrome();

  // Get bundle context synchronously during render (same pattern as LearnPanel)
  const {
    bundleId = '',
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
  } = chrome.getBundleData?.() || {};
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore
  const availableBundles = chrome.getAvailableBundles?.() || [];

  const displayBundleName =
    availableBundles.find(
      (b: { id: string; title: string }) => b.id === bundleId
    )?.title || bundleId;
  const isHomePage = !hasBundleScope(bundleId, availableBundles);

  // Search state
  const [searchText, setSearchText] = useState('');
  const [rawSearchResults, setRawSearchResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [completedQuery, setCompletedQuery] = useState('');
  const [recentQueries, setRecentQueries] = useState<
    { query: string; resultCount: number }[]
  >([]);

  // Pagination state
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

  // Filter state
  const [selectedFilters, setSelectedFilters] = useState<string[]>([]);
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  // Recommended content state
  const [activeToggle, setActiveToggle] = useState<string>(
    isHomePage ? 'all' : 'bundle'
  );
  const [allQuickStarts, setAllQuickStarts] = useState<
    Awaited<ReturnType<typeof fetchAllData>>[1]
  >([]);

  // Service favorite pages state (same as All Services page)
  const [favoritePages, setFavoritePages] = useState<FavoritePage[]>([]);
  const favoriteToggleSeqRef = useRef<Map<string, number>>(new Map());

  // Filter options
  const filterOptions = [
    { value: 'services', label: 'Services' },
    { value: 'documentation', label: 'Documentation' },
    { value: 'quickstart', label: 'Quick starts' },
    { value: 'kb', label: 'Knowledgebase' },
    { value: 'api', label: 'API Documentation' },
    { value: 'support', label: 'Support cases' },
  ];

  const debouncedSearchText = useDebounce(searchText, 500);

  // Client-side filtered results (no API call needed)
  const filteredSearchResults = useMemo(() => {
    if (selectedFilters.length === 0) {
      return rawSearchResults;
    }

    return rawSearchResults.filter((result) => {
      return selectedFilters.some((filter) => {
        switch (filter) {
          case 'documentation':
            return result.type === 'documentation';
          case 'quickstart':
            return result.type === 'quickstart';
          case 'api':
            return result.type === 'api';
          case 'kb':
            return result.type === 'kb';
          case 'support':
            return result.type === 'support';
          case 'services':
            return result.type === 'service';
          default:
            return false;
        }
      });
    });
  }, [rawSearchResults, selectedFilters]);

  const scopedSearchResults = useMemo(
    () =>
      scopeSearchResults(
        filteredSearchResults,
        activeToggle,
        bundleId,
        isHomePage
      ),
    [filteredSearchResults, activeToggle, bundleId, isHomePage]
  );

  // Reset page when search text or filters change
  useEffect(() => {
    setPage(1);
  }, [debouncedSearchText, selectedFilters]);

  // Load recent search queries from localStorage on component mount
  useEffect(() => {
    const saved = localStorage.getItem('help-panel-recent-queries');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          // Handle both old format (string[]) and new format ({query, resultCount}[])
          const formatted = parsed.map((item) =>
            typeof item === 'string' ? { query: item, resultCount: 0 } : item
          );
          setRecentQueries(formatted);
        }
      } catch (error) {
        console.error(
          'Failed to parse recent queries from localStorage:',
          error
        );
        localStorage.removeItem('help-panel-recent-queries');
      }
    }
  }, []);

  // Persist the same product and content-type scoped count shown in results.
  useEffect(() => {
    const query = searchText.trim();
    if (!query || isSearching || completedQuery !== query) return;
    setRecentQueries((previous) => {
      const filtered = previous.filter((q) => q.query !== query);
      const updated = [
        { query, resultCount: scopedSearchResults.length },
        ...filtered,
      ].slice(0, 3);
      localStorage.setItem(
        'help-panel-recent-queries',
        JSON.stringify(updated)
      );
      return updated;
    });
  }, [searchText, isSearching, completedQuery, scopedSearchResults]);

  const performSearch = async (
    query: string
  ): Promise<SearchResult[] | null> => {
    if (!query.trim()) return [];

    try {
      // Learning resources: backend fuzzy search on spec.displayName
      const [, quickStarts] = await fetchAllData(chrome.auth.getUser, {
        'display-name': query.trim(),
        fuzzy: true,
      });

      // Load API documentation and bundles for services + API docs
      const [bundleInfo, bundles] = await Promise.all([
        fetchBundleInfo(),
        fetchBundles(),
      ]);

      const apiDocs = bundleInfo.map((bundleInfo) => {
        const services = bundleInfo.bundleLabels.map((bundleLabel) => {
          const matchingBundle = bundles.find(
            (bundle) => bundle.id === bundleLabel
          );
          return matchingBundle ? matchingBundle.title : bundleLabel;
        });

        return {
          name: bundleInfo.frontendName,
          services,
          bundleTags: bundleInfo.bundleLabels,
          url: bundleInfo.url,
        };
      });

      // Quickstart results (backend order; relevance from position)
      const quickstartResults: SearchResult[] = quickStarts.map(
        (resource, index) => {
          const bundleTags =
            resource.metadata.tags
              ?.filter((tag) => tag.kind === 'bundle')
              .map((tag) => tag.value) || [];
          return {
            id: `lr-${resource.metadata.name}`,
            title: resource.spec.displayName,
            description: resource.spec.description || '',
            type: resource.metadata.externalDocumentation
              ? 'documentation'
              : 'quickstart',
            url: resource.spec.link?.href,
            tags: resource.metadata.tags?.map((tag) => tag.value) || [],
            bundleTags,
            isBookmarked: resource.metadata.favorite,
            resourceName: resource.metadata.name,
            relevanceScore: Math.max(0, 100 - index * 2), // Backend order = relevance
          };
        }
      );

      // Services: build then filter client-side by query
      const serviceResults: SearchResult[] = [];
      bundles.forEach((bundle) => {
        bundle.navItems.forEach((navItem) => {
          const isFav = favoritePages.some(
            (fp) => fp.pathname === navItem.href && fp.favorite
          );
          serviceResults.push({
            id: `service-${navItem.appId}`,
            title: navItem.title,
            description: `${bundle.title} service`,
            type: 'service',
            url: navItem.href,
            tags: [bundle.title, bundle.id],
            isFavorited: isFav,
          });
        });
      });
      const filteredServiceResults = serviceResults
        .filter((r) => matchesQuery(r, query))
        .map((r, i) => ({ ...r, relevanceScore: 80 - i }));

      // API docs: build then filter client-side by query
      const apiDocResults: SearchResult[] = apiDocs.map((apiDoc, index) => ({
        id: `api-${index}`,
        title: apiDoc.name,
        description: `API documentation for ${apiDoc.services.join(', ')}`,
        type: 'api',
        url: apiDoc.url,
        tags: apiDoc.services,
        bundleTags: apiDoc.bundleTags,
      }));
      const filteredApiResults = apiDocResults
        .filter((r) => matchesQuery(r, query))
        .map((r, i) => ({ ...r, relevanceScore: 70 - i }));

      return [
        ...quickstartResults,
        ...filteredServiceResults,
        ...filteredApiResults,
      ];
    } catch (error) {
      console.error('Failed to search data:', error);
      return null;
    }
  };

  /**
   * Resolve a list of curated {@link RecommendedItem} entries into concrete
   * {@link SearchResult} objects. Dynamic items are matched against the
   * supplied learning resources by `metadata.name`; static items are
   * converted directly.
   */
  const resolveRecommendedItems = (
    items: RecommendedItem[],
    resources: Awaited<ReturnType<typeof fetchAllData>>[1]
  ): SearchResult[] => {
    const resourceMap = new Map(resources.map((r) => [r.metadata.name, r]));

    const results: SearchResult[] = [];

    for (const item of items) {
      if (results.length >= RECOMMENDED_CONTENT_LIMIT) break;

      if (item.kind === 'static') {
        results.push({
          id: `rec-static-${item.title}`,
          title: item.title,
          description: item.description,
          type: item.type,
          url: item.url,
          bundleTags: item.bundleTags,
        });
      } else {
        const resource = resourceMap.get(item.resourceName);
        if (resource) {
          const bundleTags =
            resource.metadata.tags
              ?.filter((tag) => tag.kind === 'bundle')
              .map((tag) => tag.value) || [];
          results.push({
            id: `lr-${resource.metadata.name}`,
            title: resource.spec.displayName,
            description: resource.spec.description || '',
            type: resource.metadata.externalDocumentation
              ? 'documentation'
              : 'quickstart',
            url: resource.spec.link?.href,
            tags: resource.metadata.tags?.map((tag) => tag.value) || [],
            bundleTags,
            isBookmarked: resource.metadata.favorite,
            resourceName: resource.metadata.name,
          });
        }
      }
    }

    return results;
  };

  /**
   * Build a fallback list from API resources when no curated config exists
   * for the active bundle. Filters by bundle tag when appropriate and returns
   * up to {@link RECOMMENDED_CONTENT_LIMIT} items.
   */
  const buildFallbackRecommendedContent = (
    resources: Awaited<ReturnType<typeof fetchAllData>>[1],
    filterByBundle: boolean
  ): SearchResult[] => {
    let filtered = resources;

    if (filterByBundle && bundleId) {
      filtered = resources.filter((resource) =>
        resource.metadata.tags?.some(
          (tag) => tag.kind === 'bundle' && matchesBundle(tag.value, bundleId)
        )
      );
    }

    return filtered.slice(0, RECOMMENDED_CONTENT_LIMIT).map((resource) => {
      const bundleTags =
        resource.metadata.tags
          ?.filter((tag) => tag.kind === 'bundle')
          .map((tag) => tag.value) || [];
      return {
        id: `lr-${resource.metadata.name}`,
        title: resource.spec.displayName,
        description: resource.spec.description || '',
        type: resource.metadata.externalDocumentation
          ? 'documentation'
          : 'quickstart',
        url: resource.spec.link?.href,
        tags: resource.metadata.tags?.map((tag) => tag.value) || [],
        bundleTags,
        isBookmarked: resource.metadata.favorite,
        resourceName: resource.metadata.name,
      };
    });
  };

  // Load quickstarts data once on mount (skip when chrome auth is unavailable, e.g. in tests)
  useEffect(() => {
    let cancelled = false;
    if (!chrome?.auth?.getUser) {
      return () => {
        cancelled = true;
      };
    }
    fetchAllData(chrome.auth.getUser, {})
      .then(([, quickStarts]) => {
        if (!cancelled) {
          setAllQuickStarts(quickStarts);
        }
      })
      .catch((error) => {
        console.error('Failed to load learning resources:', error);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Load favorite pages on mount (same API as All Services star icons)
  useEffect(() => {
    let cancelled = false;
    fetchFavoritePages()
      .then((pages) => {
        if (!cancelled) {
          setFavoritePages(pages);
        }
      })
      .catch((error) => {
        console.error('Failed to load favorite pages:', error);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Compute recommended content from loaded data (no async needed)
  const computedRecommendedContent = useMemo(() => {
    const showBundleContent =
      activeToggle === 'bundle' && !isHomePage && bundleId;

    if (showBundleContent) {
      const curatedItems =
        bundleRecommendedContent[bundleId] ||
        bundleRecommendedContent[normalizeBundleId(bundleId)];
      if (curatedItems?.length) {
        const resolved = resolveRecommendedItems(curatedItems, allQuickStarts);
        if (resolved.length > 0) return resolved;
      }
      return buildFallbackRecommendedContent(allQuickStarts, true);
    }

    const defaultResolved = resolveRecommendedItems(
      defaultRecommendedContent,
      allQuickStarts
    );
    if (defaultResolved.length > 0) return defaultResolved;
    return buildFallbackRecommendedContent(allQuickStarts, false);
  }, [allQuickStarts, activeToggle, isHomePage, bundleId]);

  // Sync isFavorited on service results when favoritePages or results change
  useEffect(() => {
    if (rawSearchResults.length === 0) return;
    setRawSearchResults((prev) =>
      prev.map((result) => {
        if (result.type !== 'service' || !result.url) return result;
        const isFav = favoritePages.some(
          (fp) => fp.pathname === result.url && fp.favorite
        );
        return isFav !== result.isFavorited
          ? { ...result, isFavorited: isFav }
          : result;
      })
    );
  }, [favoritePages, rawSearchResults.length]);

  // Perform search
  useEffect(() => {
    let cancelled = false;
    if (!debouncedSearchText.trim()) {
      setRawSearchResults([]);
      setIsSearching(false);
      setCompletedQuery('');
      return () => {
        cancelled = true;
      };
    }
    setIsSearching(true);
    setCompletedQuery('');

    const executeSearch = async () => {
      try {
        const filteredResults = await performSearch(debouncedSearchText);
        if (cancelled) return;
        setRawSearchResults(filteredResults ?? []);
        setCompletedQuery(
          filteredResults === null ? '' : debouncedSearchText.trim()
        );
      } catch (error) {
        if (cancelled) return;
        console.error('Search failed:', error);
        setRawSearchResults([]);
        setCompletedQuery('');
      } finally {
        if (!cancelled) setIsSearching(false);
      }
    };

    executeSearch();
    return () => {
      cancelled = true;
    };
  }, [debouncedSearchText]);

  // Handlers
  const handleSearchChange = (value: string) => {
    setSearchText(value);
    setNewActionTitle(value);
  };

  const handleClear = () => {
    setSearchText('');
    setNewActionTitle('');
  };

  const handleClearSearchHistory = () => {
    setRecentQueries([]);
    localStorage.removeItem('help-panel-recent-queries');
  };

  const handleSetPage = (
    _event: React.MouseEvent | React.KeyboardEvent | MouseEvent,
    newPage: number
  ) => {
    setPage(newPage);
  };

  const handlePerPageSelect = (
    _event: React.MouseEvent | React.KeyboardEvent | MouseEvent,
    newPerPage: number,
    newPage: number
  ) => {
    setPerPage(newPerPage);
    setPage(newPage);
  };

  const handleFilterToggle = () => {
    setIsFilterOpen(!isFilterOpen);
  };

  const handleFilterSelect = (value: string) => {
    setSelectedFilters((prev) => {
      const isSelected = prev.includes(value);
      if (isSelected) {
        return prev.filter((filter) => filter !== value);
      } else {
        return [...prev, value];
      }
    });
  };

  const handleFilterChipRemove = (filterToRemove: string) => {
    setSelectedFilters((prev) =>
      prev.filter((filter) => filter !== filterToRemove)
    );
  };

  const clearAllFilters = () => {
    setSelectedFilters([]);
  };

  const handleRecentQueryClick = (query: string) => {
    setSearchText(query);
    setNewActionTitle(query);
  };

  const handleToggleChange = (
    _event: React.MouseEvent | React.KeyboardEvent | MouseEvent,
    isSelected: boolean,
    value: string
  ) => {
    if (isSelected) {
      setActiveToggle(value);
      setPage(1);
    }
  };

  const handleBookmarkToggle = (
    resourceName: string,
    newBookmarkState: boolean
  ) => {
    setRawSearchResults((prev) =>
      prev.map((result) =>
        result.resourceName === resourceName
          ? { ...result, isBookmarked: newBookmarkState }
          : result
      )
    );

    fetchAllData(chrome.auth.getUser, {})
      .then(([, quickStarts]) => {
        setAllQuickStarts(quickStarts);
      })
      .catch((error) => {
        console.error('Failed to refresh learning resources data:', error);
      });
  };

  const handleFavoriteToggle = async (
    pathname: string,
    newFavoriteState: boolean
  ) => {
    const seq = (favoriteToggleSeqRef.current.get(pathname) ?? 0) + 1;
    favoriteToggleSeqRef.current.set(pathname, seq);

    setRawSearchResults((prev) =>
      prev.map((result) =>
        result.type === 'service' && result.url === pathname
          ? { ...result, isFavorited: newFavoriteState }
          : result
      )
    );

    try {
      const updatedPages = await toggleFavoritePage(pathname, newFavoriteState);
      if (favoriteToggleSeqRef.current.get(pathname) !== seq) return;
      setFavoritePages(updatedPages);
    } catch (error) {
      console.error('Failed to toggle favorite:', error);
      if (favoriteToggleSeqRef.current.get(pathname) !== seq) return;
      setRawSearchResults((prev) =>
        prev.map((result) =>
          result.type === 'service' && result.url === pathname
            ? { ...result, isFavorited: !newFavoriteState }
            : result
        )
      );
    }
  };

  return (
    <Stack
      hasGutter
      className="pf-v6-u-h-100"
      data-ouia-component-id="help-panel-search-root"
    >
      {/* Search Form */}
      <StackItem>
        <SearchForm
          searchText={searchText}
          onSearchChange={handleSearchChange}
          onClear={handleClear}
          selectedFilters={selectedFilters}
          onFilterSelect={handleFilterSelect}
          onFilterChipRemove={handleFilterChipRemove}
          onClearAllFilters={clearAllFilters}
          isFilterOpen={isFilterOpen}
          onFilterToggle={handleFilterToggle}
          setIsFilterOpen={setIsFilterOpen}
          filterOptions={filterOptions}
        />
      </StackItem>

      <StackItem>
        <Content>{intl.formatMessage(messages.searchPanelDescription)}</Content>
      </StackItem>

      {/* Recent Search Queries */}
      {!searchText && (
        <>
          <StackItem>
            <Stack hasGutter={false}>
              <StackItem>
                <Flex
                  alignItems={{ default: 'alignItemsCenter' }}
                  spaceItems={{ default: 'spaceItemsSm' }}
                >
                  <FlexItem>
                    <Content component="h4">
                      {intl.formatMessage(messages.searchPanelRecentSearch)}
                    </Content>
                  </FlexItem>
                  <FlexItem>
                    <Button
                      variant="link"
                      onClick={handleClearSearchHistory}
                      aria-label="Clear search history"
                    >
                      {intl.formatMessage(messages.clearSearchHistoryText)}
                    </Button>
                  </FlexItem>
                </Flex>
              </StackItem>
              <StackItem>
                {recentQueries.length > 0 ? (
                  <DataList aria-label="Recent search queries" isCompact>
                    {recentQueries.map((queryObj, index) => (
                      <DataListItem key={`${queryObj.query}-${index}`}>
                        <DataListItemRow>
                          <DataListItemCells
                            dataListCells={[
                              <DataListCell key="query" isFilled>
                                <Flex
                                  alignItems={{ default: 'alignItemsCenter' }}
                                  spaceItems={{ default: 'spaceItemsSm' }}
                                >
                                  <FlexItem>
                                    <Button
                                      variant="link"
                                      onClick={() =>
                                        handleRecentQueryClick(queryObj.query)
                                      }
                                      className="pf-v6-u-text-align-left pf-v6-u-p-0 pf-v6-u-font-size-md pf-v6-u-text-decoration-none pf-v6-u-color-link"
                                    >
                                      {queryObj.query}
                                    </Button>
                                  </FlexItem>
                                  <FlexItem>
                                    <Content
                                      component="small"
                                      className="pf-v6-u-color-200"
                                    >
                                      {queryObj.resultCount}{' '}
                                      {queryObj.resultCount === 1
                                        ? intl.formatMessage(
                                            messages.searchResultSingular
                                          )
                                        : intl.formatMessage(
                                            messages.searchResultPlural
                                          )}
                                    </Content>
                                  </FlexItem>
                                </Flex>
                              </DataListCell>,
                            ]}
                          />
                        </DataListItemRow>
                      </DataListItem>
                    ))}
                  </DataList>
                ) : (
                  <>
                    <Content
                      component="small"
                      className="pf-v6-u-color-200 pf-v6-u-text-align-center pf-v6-u-mt-md"
                    >
                      {intl.formatMessage(messages.noRecentSearchesText)}
                    </Content>
                  </>
                )}
              </StackItem>
            </Stack>
          </StackItem>
        </>
      )}

      {/* Recommended content section */}
      {!searchText && (
        <StackItem>
          <Stack hasGutter>
            <StackItem>
              <Flex
                alignItems={{ default: 'alignItemsCenter' }}
                spaceItems={{ default: 'spaceItemsSm' }}
              >
                <FlexItem>
                  <Content component="h4">
                    {intl.formatMessage(messages.searchPanelRecommendedContent)}
                  </Content>
                </FlexItem>
                {!isHomePage && (
                  <FlexItem>
                    <ToggleGroup
                      isCompact
                      aria-label={intl.formatMessage(
                        messages.filterByScopeAriaLabel
                      )}
                      data-ouia-component-id="help-panel-recommended-scope-toggle"
                    >
                      <ToggleGroupItem
                        text={intl.formatMessage(messages.allToggleText)}
                        buttonId="recommended-all-toggle"
                        isSelected={activeToggle === 'all'}
                        onChange={(event, isSelected) =>
                          handleToggleChange(event, isSelected, 'all')
                        }
                        data-ouia-component-id="help-panel-recommended-scope-toggle-all"
                      />
                      <ToggleGroupItem
                        text={displayBundleName}
                        buttonId="recommended-bundle-toggle"
                        isSelected={activeToggle === 'bundle'}
                        onChange={(event, isSelected) =>
                          handleToggleChange(event, isSelected, 'bundle')
                        }
                        data-ouia-component-id="help-panel-recommended-scope-toggle-bundle"
                      />
                    </ToggleGroup>
                  </FlexItem>
                )}
              </Flex>
            </StackItem>
            <StackItem>
              {computedRecommendedContent.length > 0 ? (
                <DataList aria-label="Recommended content" isCompact>
                  {computedRecommendedContent.map((content) => (
                    <DataListItem key={content.id}>
                      <DataListItemRow>
                        <DataListItemCells
                          dataListCells={[
                            <DataListCell key="content" isFilled>
                              <SearchResultItem
                                result={content}
                                onBookmarkToggle={handleBookmarkToggle}
                                onFavoriteToggle={handleFavoriteToggle}
                              />
                            </DataListCell>,
                          ]}
                        />
                      </DataListItemRow>
                    </DataListItem>
                  ))}
                </DataList>
              ) : (
                <Content
                  component="small"
                  className="pf-v6-u-color-200 pf-v6-u-text-align-center pf-v6-u-mt-md"
                >
                  {intl.formatMessage(messages.noRecommendedContentMessage)}
                </Content>
              )}
            </StackItem>
          </Stack>
        </StackItem>
      )}

      {/* Search Results */}
      {searchText && (
        <StackItem isFilled className="pf-v6-u-overflow-hidden">
          <SearchResults
            searchText={searchText}
            isSearching={isSearching}
            filteredSearchResults={scopedSearchResults}
            page={page}
            perPage={perPage}
            onSetPage={handleSetPage}
            onPerPageSelect={handlePerPageSelect}
            onBookmarkToggle={handleBookmarkToggle}
            onFavoriteToggle={handleFavoriteToggle}
            bundleId={bundleId}
            bundleTitle={displayBundleName}
            isHomePage={isHomePage}
            activeToggle={activeToggle}
            onToggleChange={handleToggleChange}
          />
        </StackItem>
      )}
    </Stack>
  );
};

export default SearchPanel;
