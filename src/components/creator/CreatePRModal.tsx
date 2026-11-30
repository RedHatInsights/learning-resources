import { literalMessages } from '../../Messages';
import { FormattedMessage, useIntl } from 'react-intl';
import React from 'react';
import {
  Alert,
  Button,
  Content,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Spinner,
} from '@patternfly/react-core';
import CodeBranchIcon from '@patternfly/react-icons/dist/dynamic/icons/code-branch-icon';
import { PRResponse } from '../../utils/createQuickstartPR';

type CreatePRModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  quickstartName: string;
  prLoading: boolean;
  prResult: PRResponse | null;
  prError: string | null;
  isContinuePR?: boolean;
  /** The folder the resource was loaded from, when it differs from its name. */
  renameFrom?: string | null;
};

const CreatePRModal: React.FC<CreatePRModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  quickstartName,
  prLoading,
  prResult,
  prError,
  isContinuePR = false,
  renameFrom = null,
}) => {
  const i18nIntl = useIntl();
  const showConfirm = !prLoading && !prResult && !prError;

  return (
    <Modal
      isOpen={isOpen}
      onClose={prLoading ? undefined : onClose}
      aria-label={
        isContinuePR
          ? i18nIntl.formatMessage(literalMessages.updatePullRequest9cade)
          : i18nIntl.formatMessage(literalMessages.createPullRequest64c12)
      }
      variant="small"
    >
      <ModalHeader
        title={
          prResult
            ? isContinuePR
              ? i18nIntl.formatMessage(literalMessages.pullRequestUpdated09379)
              : i18nIntl.formatMessage(literalMessages.pullRequestCreated99d17)
            : prError
            ? i18nIntl.formatMessage(literalMessages.pullRequestFailed26edb)
            : isContinuePR
            ? i18nIntl.formatMessage(literalMessages.updatePullRequest9cade)
            : i18nIntl.formatMessage(literalMessages.createPullRequest64c12)
        }
      />
      <ModalBody>
        {showConfirm && (
          <Content component="p">
            <FormattedMessage
              {...literalMessages.thisWillPullRequestForToTheQuickstarts779af}
              values={{
                isUpdate: Number(isContinuePR),
                resourceName: <strong>{quickstartName}</strong>,
              }}
            />
          </Content>
        )}
        {showConfirm && renameFrom && (
          <Alert
            variant="warning"
            isInline
            title={
              isContinuePR
                ? i18nIntl.formatMessage(
                    literalMessages.thisRenamesTheResource3ef6f
                  )
                : i18nIntl.formatMessage(
                    literalMessages.thisCreatesASeparateResourcecc77c
                  )
            }
            className="pf-v6-u-mt-md"
          >
            <FormattedMessage
              {...literalMessages.toKeepTheOriginalFolderSetTheResource6414c}
              values={{
                value1: isContinuePR ? (
                  <>
                    <FormattedMessage
                      {...literalMessages.docsQuickstartsWillBeMovedToDocsQuickstartsd7e3e}
                      values={{ value1: renameFrom, value2: quickstartName }}
                    />
                  </>
                ) : (
                  <>
                    <FormattedMessage
                      {...literalMessages.docsQuickstartsIsAddedAndDocsQuickstartsIscacd9}
                      values={{ value1: quickstartName, value2: renameFrom }}
                    />
                  </>
                ),
                element2: <strong>{renameFrom}</strong>,
              }}
            />
          </Alert>
        )}
        {prLoading && (
          <div style={{ textAlign: 'center', padding: '24px 0' }}>
            <Spinner size="lg" />
            <Content component="p" className="pf-v6-u-mt-md">
              <FormattedMessage
                {...literalMessages.submittingPullRequest464eb}
              />
            </Content>
          </div>
        )}
        {prResult && (
          <Alert
            variant="success"
            title={
              isContinuePR
                ? i18nIntl.formatMessage(
                    literalMessages.prUpdatedSuccessfully55bbd
                  )
                : i18nIntl.formatMessage(
                    literalMessages.prCreatedSuccessfully8ccc4
                  )
            }
            isInline
          >
            <a href={prResult.prUrl} target="_blank" rel="noopener noreferrer">
              {prResult.prUrl}
            </a>
          </Alert>
        )}
        {prError && (
          <Alert
            variant="danger"
            title={
              isContinuePR
                ? i18nIntl.formatMessage(literalMessages.failedToUpdatePr37a93)
                : i18nIntl.formatMessage(literalMessages.failedToCreatePr34c93)
            }
            isInline
          >
            {prError}
          </Alert>
        )}
      </ModalBody>
      <ModalFooter>
        {showConfirm && (
          <Button
            variant="primary"
            onClick={onConfirm}
            icon={<CodeBranchIcon />}
          >
            <FormattedMessage {...literalMessages.confirm04a21} />
          </Button>
        )}
        {prError && (
          <Button variant="primary" onClick={onConfirm}>
            <FormattedMessage {...literalMessages.retry9f5cd} />
          </Button>
        )}
        <Button variant="link" onClick={onClose} isDisabled={prLoading}>
          {prResult
            ? i18nIntl.formatMessage(literalMessages.closebbfa7)
            : i18nIntl.formatMessage(literalMessages.cancel77dfd)}
        </Button>
      </ModalFooter>
    </Modal>
  );
};

export default CreatePRModal;
