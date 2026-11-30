import { literalMessages } from '../../../Messages';
import { FormattedMessage } from 'react-intl';
import React, { useContext } from 'react';
import { WizardButtonsProps } from '@data-driven-forms/pf4-component-mapper';
import { Button } from '@patternfly/react-core';
import { CreatorWizardContext } from '../context';
import PlusCircleIcon from '@patternfly/react-icons/dist/dynamic/icons/plus-circle-icon';

export const STEP_DOWNLOAD = 'step-download';

export function isDownloadStep(name: string) {
  return name === STEP_DOWNLOAD;
}

const DownloadStepButtons = (props: WizardButtonsProps) => {
  const { resetCreator } = useContext(CreatorWizardContext);

  return (
    <>
      <Button
        type="button"
        variant="secondary"
        isDisabled={props.disableBack}
        onClick={() => props.handlePrev()}
      >
        <FormattedMessage {...literalMessages.backb52b3} />
      </Button>

      <Button
        type="button"
        variant="secondary"
        icon={<PlusCircleIcon />}
        onClick={resetCreator}
      >
        <FormattedMessage
          {...literalMessages.addAnotherLearningResourced11db}
        />
      </Button>
    </>
  );
};

export function makeDownloadStep() {
  return {
    name: STEP_DOWNLOAD,
    title: 'Download files',
    fields: [
      {
        component: 'lr-download-files',
        name: 'internal-download',
      },
    ],
    hasNoBodyPadding: true,
    buttons: DownloadStepButtons,
  };
}
