import { literalMessages } from '../../Messages';
import { FormattedMessage, useIntl } from 'react-intl';
import React from 'react';
import {
  Bullseye,
  Button,
  EmptyState,
  EmptyStateActions,
  EmptyStateBody,
  EmptyStateFooter,
} from '@patternfly/react-core';
import CubesIcon from '@patternfly/react-icons/dist/dynamic/icons/cubes-icon';
import { useSearchParams } from 'react-router-dom';
import { TabsEnum } from '../../utils/TabsEnum';
import './GlobalLearningResourcesContent.scss';

const EmptyStateComponent: React.FC = () => {
  const i18nIntl = useIntl();
  const [, setSearchParams] = useSearchParams();

  return (
    <Bullseye>
      <EmptyState
        headingLevel="h4"
        icon={CubesIcon}
        titleText={i18nIntl.formatMessage(
          literalMessages.noResourcesBookmarkedce63a
        )}
        className="lr-c-global-learning-resources-page__content--empty"
      >
        <EmptyStateBody>
          <FormattedMessage
            {...literalMessages.youDonTHaveAnyBookmarkedLearningResourcesa6417}
          />
        </EmptyStateBody>
        <EmptyStateFooter>
          <EmptyStateActions>
            <Button
              variant="link"
              onClick={() => setSearchParams({ tab: TabsEnum.All })}
            >
              <FormattedMessage
                {...literalMessages.goToTheAllLearningResourcesTabf13f9}
              />
            </Button>
          </EmptyStateActions>
        </EmptyStateFooter>
      </EmptyState>
    </Bullseye>
  );
};

export default EmptyStateComponent;
