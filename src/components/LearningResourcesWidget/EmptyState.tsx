import { literalMessages } from '../../Messages';
import { FormattedMessage, useIntl } from 'react-intl';
import React from 'react';
import {
  Button,
  EmptyState,
  EmptyStateBody,
  EmptyStateFooter,
  EmptyStateVariant,
  Stack,
  StackItem,
} from '@patternfly/react-core/';
import BookMarkEmptyState from './Bookmarks_empty-state.svg';

import './empty-state.scss';
import { useNavigate } from 'react-router-dom';
import { useFlag } from '@unleash/proxy-client-react';

const LearningResourcesEmptyState: React.FunctionComponent = () => {
  const i18nIntl = useIntl();
  const navigate = useNavigate();
  const enableGlobalLearningResourcesPage = useFlag(
    'platform.learning-resources.global-learning-resources'
  );
  return (
    <EmptyState
      variant={EmptyStateVariant.lg}
      title={i18nIntl.formatMessage(
        literalMessages.noBookmarkedLearningResources4cfef
      )}
      headingLevel="h4"
      icon={() => <img src={BookMarkEmptyState}></img>}
      className="pf-v6-u-py-md"
    >
      <EmptyStateBody>
        <Stack>
          <StackItem>
            <FormattedMessage
              {...literalMessages.addDocumentationQuickstartsLearningPathsAndMoreTo12edd}
            />
          </StackItem>
        </Stack>
      </EmptyStateBody>
      <EmptyStateFooter className="pf-v6-u-mt-sm">
        <Button
          variant="secondary"
          component="a"
          href={
            enableGlobalLearningResourcesPage
              ? '/learning-resources'
              : '/settings/learning-resources'
          }
          onClick={(e) => {
            e.preventDefault();
            navigate(
              enableGlobalLearningResourcesPage
                ? '/learning-resources'
                : '/settings/learning-resources'
            );
          }}
        >
          <FormattedMessage
            {...literalMessages.viewAllLearningResources53c36}
          />
        </Button>
      </EmptyStateFooter>
    </EmptyState>
  );
};

export default LearningResourcesEmptyState;
