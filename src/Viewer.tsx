import { literalMessages } from './Messages';
import { FormattedMessage, useIntl } from 'react-intl';
import React, { useEffect, useState } from 'react';
import { useChrome } from '@redhat-cloud-services/frontend-components/useChrome';
import {
  Divider,
  EmptyState,
  PageGroup,
  PageSection,
  Sidebar,
  SidebarContent,
  SidebarPanel,
} from '@patternfly/react-core';
import CatalogHeader from './components/CatalogHeader';
import CatalogFilter from './components/CatalogFilter';
import CatalogSection from './components/CatalogSection';
import TableOfContents from './components/TableOfContents';
import { useFlag } from '@unleash/proxy-client-react';
import useQuickStarts from './hooks/useQuickStarts';
import {
  BookmarkedIcon,
  OutlinedBookmarkedIcon,
} from './components/common/BookmarkIcon';
import useFilterMap from './hooks/useFilterMap';
import { UnwrappedLoader } from '@redhat-cloud-services/frontend-components-utilities/useSuspenseLoader/useSuspenseLoader';
import fetchAllData from './utils/fetchAllData';

export const Viewer = ({
  bundle,
  loader,
  purgeCache,
}: {
  bundle: string;
  loader: UnwrappedLoader<typeof fetchAllData>;
  purgeCache: () => void;
}) => {
  const i18nIntl = useIntl();
  const chrome = useChrome();
  const [localFilter, setFilter] = useState('');
  const showBookmarks = useFlag('platform.learning-resources.bookmarks');

  const [size, setSize] = useState(window.innerHeight);
  const targetBundle = bundle || 'settings';
  const [filters, allQuickStarts] = loader(chrome.auth.getUser, {
    bundle: targetBundle,
  });

  const filterMap = useFilterMap(filters);

  const { documentation, learningPaths, other, bookmarks, quickStarts } =
    useQuickStarts(allQuickStarts, localFilter);

  const quickStartsCount =
    quickStarts.length +
    documentation.length +
    learningPaths.length +
    other.length;

  chrome.updateDocumentTitle('Learning Resources');
  useEffect(() => {
    chrome.hideGlobalFilter(true);
  }, []);

  const onSearchInputChange = (searchValue: string) => {
    setFilter(searchValue);
  };

  React.useLayoutEffect(() => {
    function updateSize() {
      setSize(
        window.innerHeight -
          (document.querySelector('header')?.getBoundingClientRect()?.height ||
            0)
      );
    }
    window.addEventListener('resize', updateSize);
    updateSize();
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  return (
    <PageGroup id="learning-resources-wrapper" style={{ height: `${size}px` }}>
      <PageSection
        hasBodyWrapper={false}
        className="pf-v6-u-p-lg lr-c-catalog__header"
      >
        <CatalogHeader />
      </PageSection>
      <Divider />
      <PageSection
        hasBodyWrapper={false}
        className="pf-v6-u-background-color-200 pf-m-fill"
      >
        <div className="pf-v6-u-h-100">
          <Sidebar id="content-wrapper" isPanelRight hasGutter>
            <SidebarContent id="quick-starts" hasNoBackground>
              <div className="pf-v6-u-mb-md">
                <CatalogFilter
                  quickStartsCount={quickStartsCount}
                  onSearchInputChange={onSearchInputChange}
                />
              </div>
              {showBookmarks && (
                <React.Fragment>
                  <CatalogSection
                    purgeCache={purgeCache}
                    sectionName="bookmarks"
                    filterMap={filterMap}
                    sectionCount={bookmarks.length}
                    emptyBody={
                      <EmptyState className="lr-c-empty_bookmarks">
                        <FormattedMessage
                          {...literalMessages.noBookmarkedResourcesYetClickTheIconToe0012}
                          values={{
                            element1: (
                              <OutlinedBookmarkedIcon className="pf-v6-u-mr-sm" />
                            ),
                          }}
                        />
                      </EmptyState>
                    }
                    sectionTitle={
                      <span>
                        <FormattedMessage
                          {...literalMessages.bookmarks2a0e0}
                          values={{
                            element1: (
                              <BookmarkedIcon className="pf-v6-u-mr-sm" />
                            ),
                          }}
                        />
                      </span>
                    }
                    sectionQuickStarts={bookmarks}
                  />
                </React.Fragment>
              )}
              <CatalogSection
                purgeCache={purgeCache}
                filterMap={filterMap}
                sectionName="documentation"
                sectionCount={documentation.length}
                sectionTitle={i18nIntl.formatMessage(
                  literalMessages.documentation9e9cf
                )}
                sectionDescription={i18nIntl.formatMessage(
                  literalMessages.technicalInformationForUsingTheServicefa6b1
                )}
                sectionQuickStarts={documentation}
              />
              <CatalogSection
                sectionName="quick-starts"
                purgeCache={purgeCache}
                filterMap={filterMap}
                sectionCount={quickStarts.length}
                sectionTitle={i18nIntl.formatMessage(
                  literalMessages.quickStarts7912f
                )}
                sectionDescription={i18nIntl.formatMessage(
                  literalMessages.stepByStepInstructionsAndTasksd5361
                )}
                sectionQuickStarts={quickStarts}
              />
              <CatalogSection
                sectionName="learning-paths"
                purgeCache={purgeCache}
                filterMap={filterMap}
                sectionCount={learningPaths.length}
                sectionTitle={i18nIntl.formatMessage(
                  literalMessages.learningPathsbe81c
                )}
                sectionDescription={i18nIntl.formatMessage(
                  literalMessages.collectionsOfLearningMaterialsContributingToACommon7fa6d
                )}
                sectionQuickStarts={learningPaths}
              />
              <CatalogSection
                sectionName="other-content-types"
                purgeCache={purgeCache}
                filterMap={filterMap}
                sectionCount={other.length}
                sectionTitle={i18nIntl.formatMessage(
                  literalMessages.otherContentTypes56465
                )}
                sectionDescription={i18nIntl.formatMessage(
                  literalMessages.tutorialsVideosEBooksAndMoreToHelp6c1c1
                )}
                sectionQuickStarts={other}
              />
            </SidebarContent>
            <SidebarPanel
              variant="sticky"
              className="pf-v6-u-pl-lg pf-v6-u-pl-0-on-lg"
              hasNoBackground
            >
              <TableOfContents
                defaultActive="bookmarks"
                linkItems={[
                  {
                    id: 'bookmarks',
                    label: `Bookmarks (${bookmarks.length})`,
                  },
                  {
                    id: 'documentation',
                    label: `Documentation (${documentation.length})`,
                  },
                  {
                    id: 'quick-starts',
                    label: `Quick starts (${quickStarts.length})`,
                  },
                  {
                    id: 'learning-paths',
                    label: `Learning paths (${learningPaths.length})`,
                  },
                  {
                    id: 'other-content-types',
                    label: `Other content types (${other.length})`,
                  },
                ]}
              />
            </SidebarPanel>
          </Sidebar>
        </div>
      </PageSection>
    </PageGroup>
  );
};
