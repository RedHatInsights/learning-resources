import { literalMessages } from '../../Messages';
import { FormattedMessage, useIntl } from 'react-intl';
import React from 'react';
import { Spinner, Tab, TabTitleText, Tabs } from '@patternfly/react-core';
import './GlobalLearningResourcesTabs.scss';
import useChrome from '@redhat-cloud-services/frontend-components/useChrome';
import { QuickStart } from '@patternfly/quickstarts';
import { Link, useSearchParams } from 'react-router-dom';
import { TabsEnum } from '../../utils/TabsEnum';
import { UnwrappedLoader } from '@redhat-cloud-services/frontend-components-utilities/useSuspenseLoader';
import fetchAllData from '../../utils/fetchAllData';
import { FetchQuickstartsOptions } from '../../utils/fetchQuickstarts';

interface GlobalLearningResourcesTabsProps {
  loader?: UnwrappedLoader<typeof fetchAllData>;
  loaderOptions?: FetchQuickstartsOptions;
}

const GlobalLearningResourcesTabs: React.FC<
  GlobalLearningResourcesTabsProps
> = ({ loader, loaderOptions }) => {
  const i18nIntl = useIntl();
  const [searchParams] = useSearchParams();
  const chrome = useChrome();
  type LoaderResponse = [unknown, QuickStart[]];
  const fallback: LoaderResponse = [{}, []];
  const [, quickStarts]: LoaderResponse =
    loader?.(chrome.auth.getUser, loaderOptions) ?? fallback;

  const bookmarkedResourcesCount = quickStarts.reduce(
    (acc, cur) => (cur.metadata.favorite ? acc + 1 : acc),
    0
  );

  return (
    <Tabs
      aria-label={i18nIntl.formatMessage(literalMessages.tabfe06e)}
      role={i18nIntl.formatMessage(literalMessages.regiona94a5)}
      className="lr-c-global-learning-resources-tabs pf-v6-u-pt-md pf-v6-u-pl-xl"
      activeKey={
        searchParams.get(i18nIntl.formatMessage(literalMessages.tabe9746))!
      }
    >
      <Tab
        eventKey={i18nIntl.formatMessage(literalMessages.alld87c4)}
        title={
          <Link
            to={{
              pathname: '.',
              search: `?tab=${TabsEnum.All}`,
            }}
          >
            <TabTitleText>
              <FormattedMessage
                {...literalMessages.allLearningResources99972}
                values={{
                  value1: !loader ? <Spinner size="md" /> : quickStarts.length,
                }}
              />
            </TabTitleText>
          </Link>
        }
        tabContentId={i18nIntl.formatMessage(
          literalMessages.reftabresources74254
        )}
      />
      <Tab
        eventKey={i18nIntl.formatMessage(literalMessages.bookmarks6f48b)}
        title={
          <Link
            to={{
              pathname: '.',
              search: `?tab=${TabsEnum.Bookmarks}`,
            }}
          >
            <TabTitleText>
              <FormattedMessage
                {...literalMessages.myBookmarkedResourcesb7007}
                values={{
                  value1: !loader ? (
                    <Spinner size="md" />
                  ) : (
                    bookmarkedResourcesCount
                  ),
                }}
              />
            </TabTitleText>
          </Link>
        }
        tabContentId={i18nIntl.formatMessage(
          literalMessages.reftabbookmarks56836
        )}
      />
    </Tabs>
  );
};

export default GlobalLearningResourcesTabs;
