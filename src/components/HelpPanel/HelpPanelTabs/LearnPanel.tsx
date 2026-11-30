import { literalMessages } from '../../../Messages';
import React, { Suspense, useEffect, useMemo, useState } from 'react';
import {
  Button,
  Checkbox,
  Content,
  DataList,
  DataListCell,
  DataListItem,
  DataListItemCells,
  DataListItemRow,
  Flex,
  FlexItem,
  Label,
  MenuToggle,
  MenuToggleElement,
  Pagination,
  Select,
  SelectList,
  SelectOption,
  Spinner,
  Stack,
  StackItem,
  Title,
  ToggleGroup,
  ToggleGroupItem,
  Toolbar,
  ToolbarContent,
  ToolbarItem,
} from '@patternfly/react-core';
import { useChrome } from '@redhat-cloud-services/frontend-components/useChrome';
import { suspenseLoader as useSuspenseLoader } from '@redhat-cloud-services/frontend-components-utilities/useSuspenseLoader';
import fetchAllData from '../../../utils/fetchAllData';
import { ExtendedQuickstart } from '../../../utils/fetchQuickstarts';
import {
  BookmarkedIcon,
  OutlinedBookmarkedIcon,
} from '../../common/BookmarkIcon';
import { AngleRightIcon, ExternalLinkAltIcon } from '@patternfly/react-icons';
import axios from 'axios';
import { API_BASE, FAVORITES } from '../../../hooks/useQuickStarts';
import { FiltersMetadata } from '../../../utils/FiltersCategoryInterface';
import { FormattedMessage, useIntl } from 'react-intl';
import messages from '../../../Messages';
import {
  AllQuickStartStates,
  QuickStartContextProvider,
  QuickStartContextValues,
  QuickStartController,
  getDefaultQuickStartState,
} from '@patternfly/quickstarts';
import { getOpenQuickstartInHelpPanelStore } from '../../../store/openQuickstartInHelpPanelStore';
import { useGetState } from '@scalprum/react-core';
import type { OpenQuickstartInHelpPanelState } from '../../../store/openQuickstartInHelpPanelStore';

// Bundle name mapping to get abbreviated names
const getBundleDisplayName = (bundleValue: string): string => {
  const fullName = FiltersMetadata[bundleValue];
  if (!fullName)
    return bundleValue.charAt(0).toUpperCase() + bundleValue.slice(1);

  // Extract abbreviated name by taking the part before parentheses
  return fullName.split(' (')[0];
};

// Learning Resource Item Component
const LearningResourceItem: React.FC<{
  resource: ExtendedQuickstart;
  onBookmarkToggle: (resource: ExtendedQuickstart) => void;
  onQuickStartClick?: (quickstartId: string) => void;
}> = ({ resource, onBookmarkToggle, onQuickStartClick }) => {
  const chrome = useChrome();
  const [isBookmarked, setIsBookmarked] = useState(resource.metadata.favorite);

  const handleBookmarkClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    try {
      const user = await chrome.auth.getUser();
      if (!user) {
        throw new Error('User not logged in');
      }
      const account = user.identity.internal?.account_id;

      setIsBookmarked(!isBookmarked);
      await axios.post(`${API_BASE}${FAVORITES}?account=${account}`, {
        quickstartName: resource.metadata.name,
        favorite: !isBookmarked,
      });
      onBookmarkToggle(resource);
    } catch (error) {
      setIsBookmarked(resource.metadata.favorite);
    }
  };

  const handleResourceClick = () => {
    if (resource.spec.type?.text === 'Quick start') {
      onQuickStartClick?.(resource.metadata.name);
    } else if (resource.spec.link?.href) {
      window.open(resource.spec.link.href, '_blank', 'noopener,noreferrer');
    }
  };

  const bundleTags =
    resource.metadata.tags?.filter((tag) => tag.kind === 'bundle') || [];

  return (
    <Flex
      alignItems={{ default: 'alignItemsFlexStart' }}
      spaceItems={{ default: 'spaceItemsSm' }}
    >
      <FlexItem>
        <Button
          variant="plain"
          onClick={handleBookmarkClick}
          icon={
            isBookmarked ? (
              <BookmarkedIcon />
            ) : (
              <OutlinedBookmarkedIcon className="pf-v6-t-color-100" />
            )
          }
        />
      </FlexItem>

      <FlexItem flex={{ default: 'flex_1' }}>
        <Stack hasGutter={false}>
          <StackItem>
            <Button
              variant="link"
              onClick={handleResourceClick}
              isInline
              className="pf-v6-u-text-align-left pf-v6-u-p-0"
            >
              {resource.spec.displayName}
              {resource.spec.link?.href &&
                resource.spec.type?.text !== 'Quick start' && (
                  <ExternalLinkAltIcon className="pf-v6-u-ml-xs" />
                )}
            </Button>
          </StackItem>
          <StackItem>
            <Flex
              justifyContent={{ default: 'justifyContentSpaceBetween' }}
              alignItems={{ default: 'alignItemsCenter' }}
            >
              <FlexItem>
                <Content component="small">{resource.spec.type?.text}</Content>
              </FlexItem>
              {bundleTags.length > 0 && (
                <FlexItem>
                  <Flex spaceItems={{ default: 'spaceItemsXs' }}>
                    {bundleTags.map((tag, index: number) => (
                      <FlexItem key={index}>
                        <Label color="grey" variant="filled" isCompact>
                          {getBundleDisplayName(tag.value)}
                        </Label>
                      </FlexItem>
                    ))}
                  </Flex>
                </FlexItem>
              )}
            </Flex>
          </StackItem>
        </Stack>
      </FlexItem>
    </Flex>
  );
};

const LearnPanelContent: React.FC<{
  setNewActionTitle: (title: string) => void;
}> = ({
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  setNewActionTitle: _setNewActionTitle,
}) => {
  const intl = useIntl();
  const chrome = useChrome();
  const { loader, purgeCache } = useSuspenseLoader(fetchAllData);

  const CONTENT_TYPE_OPTIONS = [
    {
      value: 'documentation',
      label: intl.formatMessage(messages.contentTypeDocumentation),
    },
    {
      value: 'quickstart',
      label: intl.formatMessage(messages.contentTypeQuickstarts),
    },
    {
      value: 'learningPath',
      label: intl.formatMessage(messages.contentTypeLearningPaths),
    },
    {
      value: 'otherResource',
      label: intl.formatMessage(messages.contentTypeOther),
    },
  ];
  const [isContentTypeOpen, setIsContentTypeOpen] = useState(false);
  const [selectedContentTypes, setSelectedContentTypes] = useState<string[]>(
    []
  );
  const [showBookmarkedOnly, setShowBookmarkedOnly] = useState(false);
  const [activeToggle, setActiveToggle] = useState<string>('all');
  const [allQuickStarts, setAllQuickStarts] = useState<ExtendedQuickstart[]>(
    []
  );
  const [isLoading, setIsLoading] = useState(true);

  // Pagination state
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

  // Quickstart state
  const [activeQuickStartID, setActiveQuickStartID] = useState<string>('');
  const [allQuickStartStates, setAllQuickStartStates] =
    useState<AllQuickStartStates>({});

  // Listen for quickstart open events from search panel or other sources
  const openQuickstartStore = getOpenQuickstartInHelpPanelStore();
  const openQuickstartState =
    useGetState<OpenQuickstartInHelpPanelState>(openQuickstartStore);

  useEffect(() => {
    const { pendingOpen } = openQuickstartState;
    if (!pendingOpen) return;
    const { quickstartId } = pendingOpen;

    // Open the quickstart in drill-down mode
    setActiveQuickStartID(quickstartId);
    // Initialize state if needed
    if (!allQuickStartStates[quickstartId]) {
      setAllQuickStartStates((prev) => ({
        ...prev,
        [quickstartId]: getDefaultQuickStartState(),
      }));
    }

    // Consume the event
    openQuickstartStore.updateState('CONSUMED_OPEN');
  }, [
    openQuickstartState.pendingOpen,
    allQuickStartStates,
    openQuickstartStore,
  ]);

  const {
    bundleId = '',
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
  } = chrome.getBundleData?.() || {};
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore
  const availableBundles = chrome.getAvailableBundles?.() || [];

  const displayBundleName =
    availableBundles.find((b) => b.id === bundleId)?.title || bundleId;

  // Load data on mount to avoid side effects during render.
  // useSuspenseLoader's loader throws the pending Promise for Suspense; when used in useEffect
  // that thrown Promise is caught here. Treat it as the in-flight request and subscribe to it.
  useEffect(() => {
    const loadData = async () => {
      try {
        const [, quickStarts] = await loader(chrome.auth.getUser, {});
        setAllQuickStarts(quickStarts);
        setIsLoading(false);
      } catch (error) {
        if (error && typeof (error as Promise<unknown>).then === 'function') {
          (error as Promise<[unknown, ExtendedQuickstart[]]>)
            .then(([, quickStarts]) => {
              setAllQuickStarts(quickStarts);
              setIsLoading(false);
            })
            .catch((err) => {
              console.error('Failed to load learning resources data:', err);
              setIsLoading(false);
            });
        } else {
          console.error('Failed to load learning resources data:', error);
          setIsLoading(false);
        }
      }
    };

    loadData();
  }, [chrome, loader]);

  // Check if we're on the home page (no specific bundle context)
  const isHomePage =
    !displayBundleName ||
    displayBundleName.toLowerCase() === 'home' ||
    displayBundleName.toLowerCase() === 'landing';

  // Filter and process learning resources
  const filteredResources = useMemo(() => {
    let filtered = allQuickStarts;

    // Filter by bundle if not showing all (and not on home page)
    if (activeToggle === 'bundle' && !isHomePage) {
      const currentBundleId = bundleId;
      filtered = filtered.filter((resource: ExtendedQuickstart) => {
        const bundleTag = resource.metadata.tags?.find(
          (tag) => tag.kind === 'bundle'
        );
        return bundleTag?.value === currentBundleId;
      });
    }

    // Filter by content type
    if (selectedContentTypes.length > 0) {
      filtered = filtered.filter((resource: ExtendedQuickstart) => {
        if (
          selectedContentTypes.includes('documentation') &&
          resource.metadata.externalDocumentation
        ) {
          return true;
        }
        if (
          selectedContentTypes.includes('learningPath') &&
          resource.metadata.learningPath
        ) {
          return true;
        }
        if (
          selectedContentTypes.includes('otherResource') &&
          resource.metadata.otherResource
        ) {
          return true;
        }
        if (
          selectedContentTypes.includes('quickstart') &&
          !resource.metadata.externalDocumentation &&
          !resource.metadata.learningPath &&
          !resource.metadata.otherResource
        ) {
          return true;
        }
        return false;
      });
    }

    // Filter by bookmark status
    if (showBookmarkedOnly) {
      filtered = filtered.filter(
        (resource: ExtendedQuickstart) => resource.metadata.favorite
      );
    }

    return filtered;
  }, [
    allQuickStarts,
    activeToggle,
    selectedContentTypes,
    showBookmarkedOnly,
    isHomePage,
    bundleId,
  ]);

  // Paginated resources
  const paginatedResources = useMemo(() => {
    const startIndex = (page - 1) * perPage;
    const endIndex = startIndex + perPage;
    return filteredResources.slice(startIndex, endIndex);
  }, [filteredResources, page, perPage]);

  // Reset page when filters change
  useEffect(() => {
    setPage(1);
  }, [activeToggle, selectedContentTypes, showBookmarkedOnly, bundleId]);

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

  const handleContentTypeToggle = () => {
    setIsContentTypeOpen(!isContentTypeOpen);
  };

  const handleContentTypeSelect = (
    _event: React.MouseEvent<Element, MouseEvent> | undefined,
    selection: string | number | undefined
  ) => {
    if (typeof selection === 'string') {
      setSelectedContentTypes((prev) => {
        if (prev.includes(selection)) {
          return prev.filter((item) => item !== selection);
        } else {
          return [...prev, selection];
        }
      });
    }
  };

  const handleRemoveContentType = (contentType: string) => {
    setSelectedContentTypes((prev) =>
      prev.filter((item) => item !== contentType)
    );
  };

  const handleBookmarkToggle = (
    _event: React.FormEvent<HTMLInputElement>,
    checked: boolean
  ) => {
    setShowBookmarkedOnly(checked);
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

  const handleBookmarkItemToggle = async () => {
    try {
      purgeCache();
      // Reload data after bookmark changes
      const [, quickStarts] = await loader(chrome.auth.getUser, {});
      setAllQuickStarts(quickStarts);
    } catch (error) {
      if (error && typeof (error as Promise<unknown>).then === 'function') {
        (error as Promise<[unknown, ExtendedQuickstart[]]>)
          .then(([, quickStarts]) => setAllQuickStarts(quickStarts))
          .catch((err) =>
            console.error('Failed to refresh learning resources data:', err)
          );
      } else {
        console.error('Failed to refresh learning resources data:', error);
      }
    }
  };

  const getContentTypeLabel = (value: string) => {
    return (
      CONTENT_TYPE_OPTIONS.find((option) => option.value === value)?.label ||
      value
    );
  };

  const contentTypeToggle = (toggleRef: React.Ref<MenuToggleElement>) => (
    <MenuToggle
      ref={toggleRef}
      onClick={handleContentTypeToggle}
      isExpanded={isContentTypeOpen}
      style={{ width: '100%' }}
      data-ouia-component-id="help-panel-content-type-select-toggle"
    >
      <Flex
        alignItems={{ default: 'alignItemsCenter' }}
        spaceItems={{ default: 'spaceItemsSm' }}
      >
        <FlexItem>{intl.formatMessage(messages.contentTypeLabel)}</FlexItem>
        {selectedContentTypes.length > 0 && (
          <FlexItem>
            <Label color="grey" isCompact>
              {selectedContentTypes.length}
            </Label>
          </FlexItem>
        )}
      </Flex>
    </MenuToggle>
  );

  const handleClearAllFilters = () => {
    setSelectedContentTypes([]);
  };

  const handleQuickStartClick = (quickstartId: string) => {
    setActiveQuickStartID(quickstartId);
    // Initialize state if needed
    setAllQuickStartStates((prev) => {
      if (!prev[quickstartId]) {
        return {
          ...prev,
          [quickstartId]: getDefaultQuickStartState(),
        };
      }
      return prev;
    });
  };

  const handleBackToList = () => {
    setActiveQuickStartID('');
  };

  // Find active quickstart
  const activeQuickStart = allQuickStarts.find(
    (qs) => qs.metadata.name === activeQuickStartID
  );

  // Handle bookmark toggle for active quickstart
  const handleActiveQuickStartBookmark = async () => {
    if (!activeQuickStart) return;

    try {
      const user = await chrome.auth.getUser();
      if (!user) {
        throw new Error('User not logged in');
      }
      const account = user.identity.internal?.account_id;

      const newBookmarkState = !activeQuickStart.metadata.favorite;

      // Optimistically update the local state
      setAllQuickStarts((prev) =>
        prev.map((qs) =>
          qs.metadata.name === activeQuickStart.metadata.name
            ? {
                ...qs,
                metadata: { ...qs.metadata, favorite: newBookmarkState },
              }
            : qs
        )
      );

      await axios.post(`${API_BASE}${FAVORITES}?account=${account}`, {
        quickstartName: activeQuickStart.metadata.name,
        favorite: newBookmarkState,
      });

      // Refresh data in background
      handleBookmarkItemToggle();
    } catch (error) {
      // Revert on error
      setAllQuickStarts((prev) =>
        prev.map((qs) =>
          qs.metadata.name === activeQuickStart.metadata.name
            ? {
                ...qs,
                metadata: {
                  ...qs.metadata,
                  favorite: activeQuickStart.metadata.favorite,
                },
              }
            : qs
        )
      );
    }
  };

  // Quick starts context value
  const quickStartContextValue: QuickStartContextValues = {
    allQuickStarts,
    activeQuickStartID,
    setActiveQuickStartID,
    allQuickStartStates,
    setAllQuickStartStates,
  } as QuickStartContextValues;

  return (
    <QuickStartContextProvider value={quickStartContextValue}>
      {activeQuickStart ? (
        <Stack hasGutter className="pf-v6-u-h-100">
          <StackItem>
            <Flex
              alignItems={{ default: 'alignItemsCenter' }}
              justifyContent={{ default: 'justifyContentSpaceBetween' }}
            >
              <FlexItem flex={{ default: 'flex_1' }}>
                <Flex
                  alignItems={{ default: 'alignItemsCenter' }}
                  spaceItems={{ default: 'spaceItemsXs' }}
                  flexWrap={{ default: 'wrap' }}
                >
                  <FlexItem>
                    <Button
                      variant="link"
                      onClick={handleBackToList}
                      isInline
                      className="pf-v6-u-p-0 pf-v6-u-font-size-xs"
                    >
                      {intl.formatMessage(messages.breadcrumbLearn)}
                    </Button>
                  </FlexItem>
                  <FlexItem>
                    <AngleRightIcon className="pf-v6-u-font-size-xs" />
                  </FlexItem>
                  <FlexItem>
                    <span className="pf-v6-u-font-size-xs">
                      {activeQuickStart.spec.displayName}
                    </span>
                  </FlexItem>
                </Flex>
              </FlexItem>
              <FlexItem>
                <Button
                  variant="plain"
                  onClick={handleActiveQuickStartBookmark}
                  icon={
                    activeQuickStart.metadata.favorite ? (
                      <BookmarkedIcon />
                    ) : (
                      <OutlinedBookmarkedIcon className="pf-v6-u-color-200" />
                    )
                  }
                  className="pf-v6-u-p-0"
                  aria-label={
                    activeQuickStart.metadata.favorite
                      ? intl.formatMessage(literalMessages.removeBookmark7da72)
                      : intl.formatMessage(literalMessages.addBookmark5e57a)
                  }
                />
              </FlexItem>
            </Flex>
          </StackItem>
          <StackItem>
            <div className="pfext-quick-start-panel-content">
              <Title headingLevel="h2" size="xl">
                {activeQuickStart.spec.displayName}
              </Title>
              {activeQuickStart.spec.durationMinutes && (
                <span>
                  <FormattedMessage
                    {...literalMessages.minutes20255}
                    values={{
                      value1:
                        activeQuickStart.spec.type?.text ||
                        intl.formatMessage(literalMessages.quickStartb342f),
                      value2: activeQuickStart.spec.durationMinutes,
                    }}
                  />
                </span>
              )}
            </div>
          </StackItem>
          <StackItem isFilled>
            <QuickStartController
              quickStart={activeQuickStart}
              nextQuickStarts={[]}
            />
          </StackItem>
        </Stack>
      ) : (
        <Stack
          hasGutter
          className="pf-v6-u-h-100"
          data-ouia-component-id="help-panel-learn-root"
        >
          <StackItem>
            <Content>
              {intl.formatMessage(messages.learnPanelDescription)}{' '}
              <Button
                variant="link"
                component="a"
                href="/learning-resources?tab=all"
                isInline
                iconPosition="end"
              >
                {intl.formatMessage(messages.allLearningCatalogLinkText)}
              </Button>
              .
            </Content>
          </StackItem>

          <StackItem>
            <Stack hasGutter={false}>
              <StackItem>
                <Flex>
                  <FlexItem flex={{ default: 'flex_1' }}>
                    <Select
                      id="content-type-select"
                      isOpen={isContentTypeOpen}
                      toggle={contentTypeToggle}
                      onSelect={handleContentTypeSelect}
                      onOpenChange={setIsContentTypeOpen}
                      shouldFocusToggleOnSelect
                      data-ouia-component-id="help-panel-content-type-select"
                    >
                      <SelectList>
                        {CONTENT_TYPE_OPTIONS.map((option) => (
                          <SelectOption
                            key={option.value}
                            value={option.value}
                            hasCheckbox
                            isSelected={selectedContentTypes.includes(
                              option.value
                            )}
                            data-ouia-component-id={`help-panel-content-type-option-${option.value}`}
                          >
                            {option.label}
                          </SelectOption>
                        ))}
                      </SelectList>
                    </Select>
                  </FlexItem>
                  <FlexItem>
                    <Checkbox
                      id="show-bookmarked-only"
                      label={intl.formatMessage(
                        messages.showBookmarkedOnlyLabel
                      )}
                      isChecked={showBookmarkedOnly}
                      onChange={handleBookmarkToggle}
                      data-ouia-component-id="help-panel-bookmarked-only-checkbox"
                    />
                  </FlexItem>
                </Flex>
              </StackItem>

              {/* Filter chips directly below dropdown */}
              {selectedContentTypes.length > 0 && (
                <StackItem
                  className="pf-v6-u-mt-sm"
                  data-ouia-component-id="help-panel-selected-content-type-chips"
                >
                  <Flex
                    alignItems={{ default: 'alignItemsCenter' }}
                    spaceItems={{ default: 'spaceItemsXs' }}
                  >
                    {selectedContentTypes.map((contentType) => (
                      <FlexItem key={contentType}>
                        <Label
                          variant="outline"
                          onClose={() => handleRemoveContentType(contentType)}
                          data-ouia-component-id={`help-panel-selected-chip-${contentType}`}
                        >
                          {getContentTypeLabel(contentType)}
                        </Label>
                      </FlexItem>
                    ))}
                    <FlexItem>
                      <Button
                        variant="link"
                        onClick={handleClearAllFilters}
                        isInline
                        className="pf-v6-u-font-size-sm"
                        data-ouia-component-id="help-panel-clear-filters-button"
                      >
                        {intl.formatMessage(messages.clearAllFiltersButtonText)}
                      </Button>
                    </FlexItem>
                  </Flex>
                </StackItem>
              )}
            </Stack>
          </StackItem>

          {isLoading ? (
            <StackItem
              isFilled
              className="pf-v6-u-display-flex pf-v6-u-justify-content-center pf-v6-u-align-items-center"
            >
              <Spinner size="lg" />
            </StackItem>
          ) : (
            <>
              {/* Toolbar with results count and toggle group */}
              <StackItem>
                <Toolbar
                  id="learning-resources-results-toolbar"
                  data-ouia-component-id="help-panel-learning-results-toolbar"
                >
                  <ToolbarContent>
                    <ToolbarItem>
                      <Content>
                        {intl.formatMessage(
                          messages.learningResourcesCountLabel
                        )}{' '}
                        ({filteredResources.length})
                      </Content>
                    </ToolbarItem>
                    <ToolbarItem>
                      {!isHomePage && (
                        <ToggleGroup
                          isCompact
                          aria-label={intl.formatMessage(
                            literalMessages.filterByScope4004a
                          )}
                          data-ouia-component-id="help-panel-scope-toggle"
                        >
                          <ToggleGroupItem
                            text={intl.formatMessage(messages.allToggleText)}
                            buttonId="all-toggle"
                            isSelected={activeToggle === 'all'}
                            onChange={(event, isSelected) =>
                              handleToggleChange(event, isSelected, 'all')
                            }
                            data-ouia-component-id="help-panel-scope-toggle-all"
                          />
                          <ToggleGroupItem
                            text={displayBundleName}
                            buttonId="bundle-toggle"
                            isSelected={activeToggle === 'bundle'}
                            onChange={(event, isSelected) =>
                              handleToggleChange(event, isSelected, 'bundle')
                            }
                            data-ouia-component-id="help-panel-scope-toggle-bundle"
                          />
                        </ToggleGroup>
                      )}
                    </ToolbarItem>
                  </ToolbarContent>
                </Toolbar>
              </StackItem>

              {/* Learning resources list with PatternFly List component */}
              <StackItem isFilled className="pf-v6-u-overflow-hidden">
                <div
                  className="pf-v6-u-h-100 pf-v6-u-overflow-y-auto"
                  data-ouia-component-id="help-panel-learning-resources-list"
                >
                  {filteredResources.length > 0 ? (
                    <DataList
                      aria-label={intl.formatMessage(
                        literalMessages.learningResources3ffcb
                      )}
                    >
                      {paginatedResources.map(
                        (resource: ExtendedQuickstart) => (
                          <DataListItem key={resource.metadata.name}>
                            <DataListItemRow>
                              <DataListItemCells
                                dataListCells={[
                                  <DataListCell key="resource-content" isFilled>
                                    <LearningResourceItem
                                      resource={resource}
                                      onBookmarkToggle={
                                        handleBookmarkItemToggle
                                      }
                                      onQuickStartClick={handleQuickStartClick}
                                    />
                                  </DataListCell>,
                                ]}
                              />
                            </DataListItemRow>
                          </DataListItem>
                        )
                      )}
                    </DataList>
                  ) : (
                    <Content>
                      <p>
                        {intl.formatMessage(
                          messages.noLearningResourcesMessage
                        )}
                      </p>
                    </Content>
                  )}
                </div>
              </StackItem>

              {/* Pagination */}
              {filteredResources.length > 0 && (
                <StackItem>
                  <Pagination
                    itemCount={filteredResources.length}
                    perPage={perPage}
                    page={page}
                    onSetPage={handleSetPage}
                    onPerPageSelect={handlePerPageSelect}
                    isCompact
                    data-ouia-component-id="help-panel-learning-pagination"
                  />
                </StackItem>
              )}
            </>
          )}
        </Stack>
      )}
    </QuickStartContextProvider>
  );
};

const LearnPanel = ({
  setNewActionTitle,
}: {
  setNewActionTitle: (title: string) => void;
}) => {
  return (
    <Suspense fallback={<Spinner size="lg" />}>
      <LearnPanelContent setNewActionTitle={setNewActionTitle} />
    </Suspense>
  );
};

export default LearnPanel;
