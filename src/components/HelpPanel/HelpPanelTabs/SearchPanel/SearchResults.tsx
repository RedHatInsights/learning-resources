import React, { useMemo } from 'react';
import {
  Content,
  DataList,
  DataListCell,
  DataListItem,
  DataListItemCells,
  DataListItemRow,
  EmptyState,
  EmptyStateBody,
  EmptyStateVariant,
  Flex,
  FlexItem,
  Pagination,
  Spinner,
  Stack,
  StackItem,
  Title,
  ToggleGroup,
  ToggleGroupItem,
} from '@patternfly/react-core';
import { SearchIcon } from '@patternfly/react-icons';
import { useIntl } from 'react-intl';
import SearchResultItem, { SearchResult } from './SearchResultItem';
import messages from '../../../../Messages';
import { getBundleDisplayName } from '../../../../utils/bundleUtils';
import { matchesBundle } from '../bundleScope';

export const scopeSearchResults = (
  results: SearchResult[],
  activeToggle: string,
  bundleId: string | undefined,
  isHomePage: boolean | undefined
): SearchResult[] => {
  if (activeToggle === 'all' || !bundleId || isHomePage) return results;
  return results.filter(
    (result) =>
      result.type !== 'service' &&
      result.bundleTags?.some((tag) => matchesBundle(tag, bundleId))
  );
};

interface SearchResultsProps {
  searchText: string;
  isSearching: boolean;
  filteredSearchResults: SearchResult[];
  page: number;
  perPage: number;
  onSetPage: (
    event: React.MouseEvent | React.KeyboardEvent | MouseEvent,
    newPage: number
  ) => void;
  onPerPageSelect: (
    event: React.MouseEvent | React.KeyboardEvent | MouseEvent,
    newPerPage: number,
    newPage: number
  ) => void;
  onBookmarkToggle?: (resourceName: string, newBookmarkState: boolean) => void;
  onFavoriteToggle?: (pathname: string, newFavoriteState: boolean) => void;
  // Bundle context props
  bundleId?: string;
  bundleTitle?: string;
  isHomePage?: boolean;
  activeToggle: string;
  onToggleChange: (
    event: React.MouseEvent | React.KeyboardEvent | MouseEvent,
    isSelected: boolean,
    value: string
  ) => void;
}

const SearchResults: React.FC<SearchResultsProps> = ({
  searchText,
  isSearching,
  filteredSearchResults,
  page,
  perPage,
  onSetPage,
  onPerPageSelect,
  onBookmarkToggle,
  onFavoriteToggle,
  bundleId,
  bundleTitle,
  isHomePage,
  activeToggle,
  onToggleChange,
}) => {
  const intl = useIntl();

  const paginatedResults = useMemo(() => {
    const startIndex = (page - 1) * perPage;
    const endIndex = startIndex + perPage;
    return filteredSearchResults.slice(startIndex, endIndex);
  }, [filteredSearchResults, page, perPage]);

  const displayBundleName = bundleId
    ? getBundleDisplayName(bundleId, {
        allowFallback: true,
        fallbackTitle: bundleTitle,
      })
    : '';

  if (!searchText) {
    return null;
  }

  return (
    <Stack hasGutter className="pf-v6-u-h-100">
      <StackItem>
        <Flex
          alignItems={{ default: 'alignItemsCenter' }}
          spaceItems={{ default: 'spaceItemsSm' }}
        >
          <FlexItem>
            <Content component="h4">
              {intl.formatMessage(messages.searchResultsHeader)}
            </Content>
          </FlexItem>
          {!isHomePage && bundleId && (
            <FlexItem>
              <ToggleGroup
                isCompact
                aria-label={intl.formatMessage(
                  messages.searchScopeToggleAriaLabel
                )}
                data-ouia-component-id="help-panel-search-scope-toggle"
              >
                <ToggleGroupItem
                  text={intl.formatMessage(messages.allToggleText)}
                  buttonId="search-all-toggle"
                  isSelected={activeToggle === 'all'}
                  onChange={(event, isSelected) =>
                    onToggleChange(event, isSelected, 'all')
                  }
                  data-ouia-component-id="help-panel-search-scope-toggle-all"
                />
                <ToggleGroupItem
                  text={displayBundleName}
                  buttonId="search-bundle-toggle"
                  isSelected={activeToggle === 'bundle'}
                  onChange={(event, isSelected) =>
                    onToggleChange(event, isSelected, 'bundle')
                  }
                  data-ouia-component-id="help-panel-search-scope-toggle-bundle"
                />
              </ToggleGroup>
            </FlexItem>
          )}
        </Flex>
      </StackItem>
      <StackItem isFilled className="pf-v6-u-overflow-hidden">
        <div className="pf-v6-u-h-100 pf-v6-u-overflow-y-auto">
          {isSearching ? (
            <Flex
              justifyContent={{ default: 'justifyContentCenter' }}
              className="pf-v6-u-p-md"
            >
              <Spinner size="lg" />
            </Flex>
          ) : filteredSearchResults.length > 0 ? (
            <>
              <DataList
                key={`${activeToggle}-${filteredSearchResults.length}`}
                aria-label="Search results"
              >
                {paginatedResults.map((result) => (
                  <DataListItem key={result.id}>
                    <DataListItemRow>
                      <DataListItemCells
                        dataListCells={[
                          <DataListCell key="content" isFilled>
                            <SearchResultItem
                              result={result}
                              onBookmarkToggle={onBookmarkToggle}
                              onFavoriteToggle={onFavoriteToggle}
                            />
                          </DataListCell>,
                        ]}
                      />
                    </DataListItemRow>
                  </DataListItem>
                ))}
              </DataList>
              {filteredSearchResults.length > perPage && (
                <div className="pf-v6-u-mt-md">
                  <Pagination
                    itemCount={filteredSearchResults.length}
                    perPage={perPage}
                    page={page}
                    onSetPage={onSetPage}
                    onPerPageSelect={onPerPageSelect}
                    isCompact
                    data-ouia-component-id="help-panel-search-pagination"
                  />
                </div>
              )}
            </>
          ) : (
            <EmptyState variant={EmptyStateVariant.sm}>
              <SearchIcon />
              <Title headingLevel="h4" size="lg">
                {intl.formatMessage(messages.noResultsFoundTitle)}
              </Title>
              <EmptyStateBody>
                {intl.formatMessage(messages.noResultsFoundDescription)}
              </EmptyStateBody>
            </EmptyState>
          )}
        </div>
      </StackItem>
    </Stack>
  );
};

export default SearchResults;
