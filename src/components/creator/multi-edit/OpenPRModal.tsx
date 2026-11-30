import { literalMessages } from '../../../Messages';
import { FormattedMessage, useIntl } from 'react-intl';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  AlertActionLink,
  Button,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  SearchInput,
  Spinner,
} from '@patternfly/react-core';
import { Table, Tbody, Td, Th, Thead, Tr } from '@patternfly/react-table';
import {
  CreatorPREntry,
  CreatorPRWorkspace,
  getCreatorPRWorkspace,
  listCreatorPRs,
} from '../../../utils/createQuickstartPR';

type OpenPRModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onLoad: (workspace: CreatorPRWorkspace) => void;
  /** Unsaved edits that loading a PR would discard. */
  unsavedCount: number;
};

const OpenPRModal: React.FC<OpenPRModalProps> = ({
  isOpen,
  onClose,
  onLoad,
  unsavedCount,
}) => {
  const i18nIntl = useIntl();
  const [prs, setPrs] = useState<CreatorPREntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingNumber, setLoadingNumber] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  /** The PR waiting on the author to confirm discarding unsaved work. */
  const [confirming, setConfirming] = useState<number | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setConfirming(null);
    let stale = false;
    setLoading(true);
    setError(null);
    listCreatorPRs()
      .then((list) => {
        if (!stale) setPrs(list);
      })
      .catch(() => {
        if (!stale) setError('Failed to load open creator pull requests.');
      })
      .finally(() => {
        if (!stale) setLoading(false);
      });
    return () => {
      stale = true;
    };
  }, [isOpen]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return prs.filter(
      (pr) =>
        !term ||
        pr.title.toLowerCase().includes(term) ||
        String(pr.number).includes(term) ||
        pr.branchName.toLowerCase().includes(term)
    );
  }, [prs, search]);

  const handleOpen = async (number: number) => {
    setConfirming(null);
    setLoadingNumber(number);
    setError(null);
    try {
      const workspace = await getCreatorPRWorkspace(number);
      onLoad(workspace);
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : `Failed to load PR #${number}.`
      );
    } finally {
      setLoadingNumber(null);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={loadingNumber ? undefined : onClose}
      variant="medium"
      aria-label={i18nIntl.formatMessage(literalMessages.continueOpenPra49cf)}
    >
      <ModalHeader
        title={i18nIntl.formatMessage(literalMessages.continueOpenPra49cf)}
        description={i18nIntl.formatMessage(
          literalMessages.loadsEveryResourceThePullRequestChangesAs5c265
        )}
      />
      <ModalBody>
        {unsavedCount > 0 &&
          (confirming === null ? (
            <Alert
              variant="warning"
              isInline
              title={`Opening a PR discards ${unsavedCount} unsaved ${
                unsavedCount === 1
                  ? i18nIntl.formatMessage(literalMessages.change7550b)
                  : i18nIntl.formatMessage(literalMessages.changes49a04)
              } in this workspace.`}
              className="pf-v6-u-mb-sm"
            />
          ) : (
            <Alert
              variant="danger"
              isInline
              title={`Discard ${unsavedCount} unsaved ${
                unsavedCount === 1
                  ? i18nIntl.formatMessage(literalMessages.change7550b)
                  : i18nIntl.formatMessage(literalMessages.changes49a04)
              } and open PR #${confirming}?`}
              actionLinks={
                <>
                  <AlertActionLink onClick={() => handleOpen(confirming)}>
                    <FormattedMessage
                      {...literalMessages.discardAndOpen96696}
                    />
                  </AlertActionLink>
                  <AlertActionLink onClick={() => setConfirming(null)}>
                    <FormattedMessage {...literalMessages.keepMyChanges118b1} />
                  </AlertActionLink>
                </>
              }
              className="pf-v6-u-mb-sm"
            />
          ))}
        <SearchInput
          placeholder={i18nIntl.formatMessage(
            literalMessages.searchByTitleNumberOrBranchfd674
          )}
          value={search}
          onChange={(_e, value) => setSearch(value)}
          onClear={() => setSearch('')}
          aria-label={i18nIntl.formatMessage(
            literalMessages.searchPullRequestsd64ed
          )}
        />
        {error && (
          <Alert
            variant="danger"
            isInline
            title={error}
            className="pf-v6-u-mt-sm"
          />
        )}
        {loading ? (
          <Spinner size="lg" className="pf-v6-u-mt-md" />
        ) : (
          <Table
            aria-label={i18nIntl.formatMessage(
              literalMessages.openCreatorPullRequests3b9bb
            )}
            variant="compact"
          >
            <Thead>
              <Tr>
                <Th>PR</Th>
                <Th>
                  <FormattedMessage {...literalMessages.title768e0} />
                </Th>
                <Th>
                  <FormattedMessage {...literalMessages.updatedf2f85} />
                </Th>
                <Th
                  screenReaderText={i18nIntl.formatMessage(
                    literalMessages.actionsc3cd6
                  )}
                />
              </Tr>
            </Thead>
            <Tbody>
              {filtered.map((pr) => (
                <Tr key={pr.number}>
                  <Td dataLabel="PR">
                    <a
                      href={pr.htmlUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      #{pr.number}
                    </a>
                  </Td>
                  <Td
                    dataLabel={i18nIntl.formatMessage(
                      literalMessages.title768e0
                    )}
                  >
                    {pr.title}
                  </Td>
                  <Td
                    dataLabel={i18nIntl.formatMessage(
                      literalMessages.updatedf2f85
                    )}
                  >
                    {pr.updatedAt
                      ? new Date(pr.updatedAt).toLocaleString()
                      : ''}
                  </Td>
                  <Td
                    dataLabel={i18nIntl.formatMessage(
                      literalMessages.actionsc3cd6
                    )}
                    isActionCell
                  >
                    <Button
                      variant="secondary"
                      size="sm"
                      // Unsaved work is only discarded once confirmed.
                      onClick={() =>
                        unsavedCount > 0
                          ? setConfirming(pr.number)
                          : handleOpen(pr.number)
                      }
                      isLoading={loadingNumber === pr.number}
                      isDisabled={loadingNumber !== null}
                      aria-label={`Open PR #${pr.number}`}
                    >
                      <FormattedMessage {...literalMessages.opencf9b7} />
                    </Button>
                  </Td>
                </Tr>
              ))}
              {filtered.length === 0 && (
                <Tr>
                  <Td colSpan={4}>
                    <FormattedMessage
                      {...literalMessages.noOpenCreatorPullRequests64ad8}
                    />
                  </Td>
                </Tr>
              )}
            </Tbody>
          </Table>
        )}
      </ModalBody>
      <ModalFooter>
        <Button
          variant="link"
          onClick={onClose}
          isDisabled={loadingNumber !== null}
        >
          <FormattedMessage {...literalMessages.cancel77dfd} />
        </Button>
      </ModalFooter>
    </Modal>
  );
};

export default OpenPRModal;
