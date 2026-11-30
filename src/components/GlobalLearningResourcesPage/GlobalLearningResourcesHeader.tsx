import { literalMessages } from '../../Messages';
import { FormattedMessage, useIntl } from 'react-intl';
import React from 'react';
import './GlobalLearningResourcesHeader.scss';
import {
  Content,
  ContentVariants,
  Divider,
  Stack,
  StackItem,
} from '@patternfly/react-core';

export const GlobalLearningResourcesHeader = () => {
  const i18nIntl = useIntl();
  return (
    <div className="lr-c-global-learning-resources-page__header">
      <img
        className="pf-v6-u-ml-lg pf-v6-u-mr-lg lr-c-global-learning-resources-page__header--image"
        width="48px"
        height="48px"
        src="/apps/frontend-assets/technology-icons/learning-resources.svg"
        alt={i18nIntl.formatMessage(literalMessages.learningResourcesIcon79ddc)}
      />
      <Divider
        className="pf-v6-u-pt-md pf-v6-u-pb-md"
        orientation={{
          default: 'vertical',
        }}
        inset={{
          default: 'insetSm',
        }}
      />
      <Stack className="pf-v6-u-m-lg">
        <StackItem>
          <Content component={ContentVariants.h1}>
            <FormattedMessage {...literalMessages.allLearningResources12781} />
          </Content>
        </StackItem>
        <StackItem>
          <Content component={ContentVariants.p}>
            <FormattedMessage
              {...literalMessages.seeLearningResourcesForServicesAndFeaturesAcrossff10a}
              values={{
                element1: (
                  <Content
                    component={ContentVariants.a}
                    href="https://developers.redhat.com/learn"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <FormattedMessage
                      {...literalMessages.developersRedhatCom2f587}
                    />
                  </Content>
                ),
                element2: (
                  <Content
                    component={ContentVariants.a}
                    href="https://cloud.redhat.com/learn"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <FormattedMessage
                      {...literalMessages.cloudRedhatComb79b8}
                    />
                  </Content>
                ),
                element3: (
                  <Content
                    component={ContentVariants.a}
                    href="https://www.redhat.com/en/resources"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <FormattedMessage {...literalMessages.redhatCombd241} />
                  </Content>
                ),
              }}
            />
          </Content>
        </StackItem>
      </Stack>
    </div>
  );
};

export default GlobalLearningResourcesHeader;
