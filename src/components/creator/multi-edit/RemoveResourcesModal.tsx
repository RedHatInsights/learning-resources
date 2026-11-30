import { literalMessages } from '../../../Messages';
import { FormattedMessage, useIntl } from 'react-intl';
import React from 'react';
import {
  Button,
  Content,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
} from '@patternfly/react-core';
import {
  WorkspacePR,
  WorkspaceResource,
  hasUnsavedChanges,
  resourceTitle,
} from './workspace';

type RemoveResourcesModalProps = {
  /** The resources to remove; the dialog is open while this is non-empty. */
  resources: WorkspaceResource[];
  pr: WorkspacePR | null;
  /** Names of the resources the PR changes. */
  inPR: string[];
  /** Names of the resources the PR itself added. */
  addedByPR: string[];
  /** Close the resources and revert the ones in the PR on the next save. */
  onRemoveFromPR: () => void;
  /** Only close the resources here; the PR keeps whatever it has. */
  onClose: () => void;
  onCancel: () => void;
};

const names = (resources: WorkspaceResource[]) =>
  resources.map(resourceTitle).join(', ');

/**
 * Confirms closing resources that have unsaved work or that the PR changes.
 * For the latter the author chooses: remove their changes from the PR
 * (applied on the next save, so it can still be undone), or only close them
 * here. Neither deletes a published resource; that is Delete resource.
 */
const RemoveResourcesModal: React.FC<RemoveResourcesModalProps> = ({
  resources,
  pr,
  inPR,
  addedByPR,
  onRemoveFromPR,
  onClose,
  onCancel,
}) => {
  const i18nIntl = useIntl();
  const fromPR = pr ? resources.filter((r) => inPR.includes(r.name)) : [];
  const lost = resources.filter(
    (r) => hasUnsavedChanges(r) && !inPR.includes(r.name)
  );
  const created = lost.filter((r) => r.isNew);
  const edited = lost.filter((r) => !r.isNew);
  const count = resources.length;
  const fromPRAdded = fromPR.filter((r) => addedByPR.includes(r.name));
  const fromPREdited = fromPR.filter((r) => !addedByPR.includes(r.name));
  const onlyNew = created.length === count;

  return (
    <Modal
      isOpen={count > 0}
      onClose={onCancel}
      variant="small"
      aria-labelledby="mr-remove-title"
      // Modals render outside the app root, where its scoped styles stop.
      className="learning-resources"
    >
      <ModalHeader
        title={i18nIntl.formatMessage(
          onlyNew
            ? literalMessages.discardNewResources
            : literalMessages.closeResourceCount,
          { count }
        )}
        labelId="mr-remove-title"
        titleIconVariant="warning"
      />
      <ModalBody>
        {fromPREdited.length > 0 && (
          <Content component="p">
            <FormattedMessage
              {...literalMessages.changedByPrRemoveChangesFromPrRestores1af65}
              values={{
                resourceNames: <strong>{names(fromPREdited)}</strong>,
                count: fromPREdited.length,
                prNumber: pr?.number,
              }}
            />
          </Content>
        )}
        {fromPRAdded.length > 0 && (
          <Content component="p">
            <FormattedMessage
              {...literalMessages.addedByPrRemoveChangesFromPrUndoes4434c}
              values={{
                resourceNames: <strong>{names(fromPRAdded)}</strong>,
                count: fromPRAdded.length,
                prNumber: pr?.number,
              }}
            />
          </Content>
        )}
        {fromPR.some(hasUnsavedChanges) && (
          <Content component="p">
            <FormattedMessage
              {...literalMessages.closingOnlyDiscardsUnsavedChangesTo76103}
              values={{
                element1: (
                  <strong>{names(fromPR.filter(hasUnsavedChanges))}</strong>
                ),
              }}
            />
          </Content>
        )}
        {edited.length > 0 && (
          <Content component="p">
            <FormattedMessage
              {...literalMessages.unsavedChangesToWillBeLost3c301}
              values={{ element1: <strong>{names(edited)}</strong> }}
            />
          </Content>
        )}
        {created.length > 0 && (
          <Content component="p">
            <FormattedMessage
              {...literalMessages.notBeenSavedYetAndWillBeDiscarded3569b}
              values={{
                resourceNames: <strong>{names(created)}</strong>,
                count: created.length,
              }}
            />
          </Content>
        )}
        {!onlyNew && (
          <Content component="small">
            <FormattedMessage
              {...literalMessages.closingNeverDeletesAPublishedResourceToDeletefe712}
              values={{
                hasFromPR: Number(fromPR.length > 0),
                hasOtherPR: Number(fromPR.length === 0 && !!pr),
                prNumber: pr?.number,
              }}
            />
          </Content>
        )}
      </ModalBody>
      <ModalFooter>
        {fromPR.length > 0 ? (
          <>
            <Button variant="danger" onClick={onRemoveFromPR}>
              <FormattedMessage {...literalMessages.removeChangesFromPr2d201} />
            </Button>
            <Button variant="secondary" onClick={onClose}>
              <FormattedMessage {...literalMessages.closeOnlyd8a77} />
            </Button>
          </>
        ) : (
          <Button variant="danger" onClick={onClose}>
            {onlyNew
              ? i18nIntl.formatMessage(literalMessages.discard36fff)
              : count === 1
              ? i18nIntl.formatMessage(literalMessages.closeResourcecfc01)
              : i18nIntl.formatMessage(literalMessages.closeResources320ab)}
          </Button>
        )}
        <Button variant="link" onClick={onCancel}>
          <FormattedMessage {...literalMessages.cancel77dfd} />
        </Button>
      </ModalFooter>
    </Modal>
  );
};

export default RemoveResourcesModal;
