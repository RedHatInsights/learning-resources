import { literalMessages } from '../../../Messages';
import { FormattedMessage, useIntl } from 'react-intl';
import React, {
  Dispatch,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Alert,
  AlertActionCloseButton,
  AlertActionLink,
  Badge,
  Button,
  Divider,
  Dropdown,
  DropdownItem,
  DropdownList,
  EmptyState,
  EmptyStateActions,
  EmptyStateBody,
  EmptyStateFooter,
  Label,
  MenuToggle,
  Title,
  ToggleGroup,
  ToggleGroupItem,
  Tooltip,
} from '@patternfly/react-core';
import Editor, { Monaco, OnMount } from '@monaco-editor/react';
import CodeIcon from '@patternfly/react-icons/dist/dynamic/icons/code-icon';
import ColumnsIcon from '@patternfly/react-icons/dist/dynamic/icons/columns-icon';
import EyeIcon from '@patternfly/react-icons/dist/dynamic/icons/eye-icon';
import PlusCircleIcon from '@patternfly/react-icons/dist/dynamic/icons/plus-circle-icon';
import ListIcon from '@patternfly/react-icons/dist/dynamic/icons/list-icon';
import CubesIcon from '@patternfly/react-icons/dist/dynamic/icons/cubes-icon';
import EllipsisVIcon from '@patternfly/react-icons/dist/dynamic/icons/ellipsis-v-icon';
import ExternalLinkAltIcon from '@patternfly/react-icons/dist/dynamic/icons/external-link-alt-icon';
import { detectKindFromSpec } from '../hydrateFromFiles';
import { metaForKind } from '../meta';
import ResourceIssues from '../ResourceIssues';
import { revealLine, setIssueMarkers } from '../issueMarkers';
import { ResourceIssue } from '../validateResource';
import { FilterMap } from '../../../utils/filtersInterface';
import { FilterData } from '../../../utils/FiltersCategoryInterface';
import {
  RepoQuickstartEntry,
  listRepoQuickstarts,
} from '../../../utils/createQuickstartPR';
import {
  WorkspaceAction,
  WorkspaceResource,
  WorkspaceState,
  hasUnsavedChanges,
  isInPR,
  pendingCount,
  previewForResource,
  renameTarget,
  resourceIssues,
  resourceTitle,
} from './workspace';
import { useBatchSave } from './useBatchSave';
import ResourceSidebar from './ResourceSidebar';
import ResourcePreview from './ResourcePreview';
import ResourcePickerModal from './ResourcePickerModal';
import NewResourceModal from './NewResourceModal';
import OpenPRModal from './OpenPRModal';
import ReviewChangesModal from './ReviewChangesModal';
import RemoveResourcesModal from './RemoveResourcesModal';
import { configureMonacoEnvironment } from './monaco';
import './MultiEditWorkspace.scss';

type View = 'editor' | 'split' | 'preview';
const NO_ISSUES: ResourceIssue[] = [];
const VIEW_STORAGE_KEY = 'lr-creator-multi-edit-view';

/** Split by default only where both panes get a usable width. */
function initialView(): View {
  try {
    const stored = window.localStorage.getItem(VIEW_STORAGE_KEY);
    if (stored === 'editor' || stored === 'split' || stored === 'preview') {
      return stored;
    }
  } catch {
    // Storage can be unavailable; fall back to the width-based default.
  }
  return window.innerWidth >= 1280 ? 'split' : 'editor';
}

type MultiEditWorkspaceProps = {
  filterMap: FilterMap;
  /** The tag choices New resource offers, as the single-resource wizard does. */
  filterData: FilterData;
  /** Owned by the Creator page so switching modes never drops the work. */
  state: WorkspaceState;
  dispatch: Dispatch<WorkspaceAction>;
};

const MultiEditWorkspace = ({
  filterMap,
  filterData,
  state,
  dispatch,
}: MultiEditWorkspaceProps) => {
  const i18nIntl = useIntl();
  const { save, saving, error, clearError, saved, clearSaved } = useBatchSave(
    state,
    dispatch
  );
  const [isPickerOpen, setPickerOpen] = useState(false);
  const [isNewOpen, setNewOpen] = useState(false);
  const [isOpenPROpen, setOpenPROpen] = useState(false);
  const [isReviewOpen, setReviewOpen] = useState(false);
  const [pendingRemoval, setPendingRemoval] = useState<string[]>([]);
  const [isActionsOpen, setActionsOpen] = useState(false);
  // The resources on main, which tells a published resource from one only
  // this PR added. Reloaded whenever the picker opens.
  const [catalog, setCatalog] = useState<RepoQuickstartEntry[] | null>(null);
  const [catalogLoading, setCatalogLoading] = useState(false);
  const [catalogError, setCatalogError] = useState(false);
  const catalogRequest = useRef(0);
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  const [view, setViewState] = useState<View>(initialView);
  // Per resource, so the preview reopens where the author left it.
  const [previewStages, setPreviewStages] = useState<Record<string, string>>(
    {}
  );

  const setView = (next: View) => {
    setViewState(next);
    try {
      window.localStorage.setItem(VIEW_STORAGE_KEY, next);
    } catch {
      // Only a convenience.
    }
  };

  const loadCatalog = useCallback(() => {
    const request = ++catalogRequest.current;
    setCatalogLoading(true);
    setCatalogError(false);
    listRepoQuickstarts()
      .then((list) => {
        if (request === catalogRequest.current) setCatalog(list);
      })
      .catch(() => {
        if (request === catalogRequest.current) setCatalogError(true);
      })
      .finally(() => {
        if (request === catalogRequest.current) setCatalogLoading(false);
      });
  }, []);

  // Only needed once there is something to act on.
  const hasResources = state.resources.length > 0;
  useEffect(() => {
    if (hasResources && catalog === null && !catalogLoading) loadCatalog();
  }, [hasResources]);

  /**
   * A resource that is only on the branch because this PR created it. Taking
   * it out of the PR undoes the addition, so it is never "deleted".
   */
  const isAddedByPR = (r: WorkspaceResource) =>
    !r.isNew &&
    !r.renamedFrom &&
    isInPR(state, r.name) &&
    catalog !== null &&
    !catalog.some((e) => e.name === r.name);
  // Until the catalog loads, a resource in the PR may be one it added, which
  // must never be offered for deletion.
  const canDelete = (r: WorkspaceResource) =>
    !r.isNew &&
    !isAddedByPR(r) &&
    (catalog !== null || r.renamedFrom !== undefined || !isInPR(state, r.name));

  const pending = pendingCount(state);
  const active =
    state.resources.find((r) => r.name === state.activeName) ?? null;
  const activeTarget = active && renameTarget(active);
  const activeMovesTo =
    activeTarget && activeTarget !== active?.name ? activeTarget : null;
  const activeIssues = active ? resourceIssues(active) : NO_ISSUES;
  const activeKind = useMemo(() => {
    const preview = active ? previewForResource(active) : null;
    const kind = preview?.quickStart
      ? detectKindFromSpec(
          preview.quickStart.spec as unknown as Record<string, unknown>
        )
      : null;
    return kind ? metaForKind(kind) : null;
  }, [active?.buffer]);

  const openReview = () => {
    if (pending === 0 || saving) return;
    clearError();
    setReviewOpen(true);
  };
  // Monaco binds the shortcut once; the ref keeps it pointing at fresh state.
  const openReviewRef = useRef(openReview);
  openReviewRef.current = openReview;
  const editorRef = useRef<Parameters<OnMount>[0] | null>(null);
  const monacoRef = useRef<Monaco | null>(null);
  const [editorReady, setEditorReady] = useState(false);
  const handleEditorMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () =>
      openReviewRef.current()
    );
    setEditorReady(true);
  };

  // The editor has switched to the active resource's model by the time
  // this runs.
  useEffect(() => {
    setIssueMarkers(editorRef.current, monacoRef.current, activeIssues);
  }, [activeIssues, editorReady]);

  const handleSave = async (details: Parameters<typeof save>[0]) => {
    const ok = await save(details);
    if (ok) setSavedAt(new Date());
    return ok;
  };

  /**
   * Removing a clean resource is free. Unsaved work is confirmed, and so is
   * anything the PR changes, since the author may mean to take it out.
   */
  const requestRemove = (names: string[]) => {
    const risky = state.resources.filter(
      (r) =>
        names.includes(r.name) &&
        (hasUnsavedChanges(r) || (state.pr && isInPR(state, r.name)))
    );
    if (risky.length === 0) dispatch({ type: 'removeResources', names });
    else setPendingRemoval(names);
  };

  const hasPendingWork =
    state.removals.length > 0 ||
    state.deletions.length > 0 ||
    state.restorations.length > 0;
  const isEmpty =
    state.resources.length === 0 &&
    !hasPendingWork &&
    state.deleted.length === 0;

  // What the next save does, kind by kind, so deletions are not hidden in
  // one count.
  const pendingParts = [
    [
      state.resources.filter((r) => hasUnsavedChanges(r) && !r.isNew).length,
      'edited',
    ],
    [state.resources.filter((r) => r.isNew).length, 'new'],
    [state.removals.length, 'removed from PR'],
    [state.deletions.length, 'to delete'],
    [state.restorations.length, 'to restore'],
  ]
    .filter(([count]) => count)
    .map(([count, what]) => `${count} ${what}`);

  const prStatus = state.pr ? (
    <a href={state.pr.url} target="_blank" rel="noopener noreferrer">
      <FormattedMessage
        {...literalMessages.pr7b2d8}
        values={{ value1: state.pr.number }}
      />
    </a>
  ) : (
    <span>
      <FormattedMessage {...literalMessages.notSavedToAPullRequestYetce929} />
    </span>
  );

  return (
    <div className="lr-c-multi-edit">
      <div className="lr-c-multi-edit__toolbar">
        <div className="lr-c-multi-edit__summary">
          <Title headingLevel="h2" size="lg">
            {state.resources.length === 0
              ? i18nIntl.formatMessage(literalMessages.batchEditore3cfb)
              : `${state.resources.length} ${
                  state.resources.length === 1
                    ? i18nIntl.formatMessage(literalMessages.resource7a104)
                    : i18nIntl.formatMessage(literalMessages.resources01894)
                }`}
          </Title>
          <span className="lr-c-multi-edit__status">
            {prStatus}
            <span aria-hidden="true"> · </span>
            {pending === 0
              ? savedAt && state.pr
                ? `All changes saved at ${savedAt.toLocaleTimeString()}`
                : i18nIntl.formatMessage(literalMessages.noUnsavedChanges50532)
              : pendingParts.join(' · ')}
          </span>
        </div>
        <div className="lr-c-multi-edit__actions">
          <Button
            variant="secondary"
            icon={<ListIcon />}
            onClick={() => setPickerOpen(true)}
          >
            <FormattedMessage {...literalMessages.chooseResourcese7e25} />
          </Button>
          <Button
            variant="secondary"
            icon={<PlusCircleIcon />}
            onClick={() => setNewOpen(true)}
          >
            <FormattedMessage {...literalMessages.newResource2ef27} />
          </Button>
          <Button variant="link" onClick={() => setOpenPROpen(true)}>
            <FormattedMessage {...literalMessages.continueOpenPra49cf} />
          </Button>
          <Tooltip
            content={i18nIntl.formatMessage(
              literalMessages.reviewAndSaveCtrlSInTheEditor29757
            )}
          >
            <Button
              variant="primary"
              onClick={openReview}
              isAriaDisabled={pending === 0 || saving}
              isLoading={saving}
            >
              {state.pr
                ? `Save to PR #${state.pr.number}`
                : i18nIntl.formatMessage(literalMessages.createPrab28e)}
              {pending > 0 && (
                <Badge isRead className="pf-v6-u-ml-sm">
                  {pending}
                </Badge>
              )}
            </Button>
          </Tooltip>
        </div>
      </div>

      {state.missing.length > 0 && (
        <Alert
          variant="info"
          isInline
          isPlain
          title={
            state.missing.length === 1
              ? i18nIntl.formatMessage(
                  literalMessages.thisPrChangesAFolderThatCannotBe889dd
                )
              : `This PR changes ${state.missing.length} folders that cannot be loaded`
          }
          className="pf-v6-u-mb-sm"
        >
          <FormattedMessage
            {...literalMessages.theyAreGoneFromThePrSBrancha3cff}
            values={{ value1: state.missing.join(', ') }}
          />
        </Alert>
      )}

      {saved && (
        <Alert
          variant="success"
          isInline
          title={
            saved.status === 'created'
              ? `Pull request #${saved.prNumber} created`
              : `Changes saved to pull request #${saved.prNumber}`
          }
          actionClose={<AlertActionCloseButton onClose={clearSaved} />}
          actionLinks={
            <AlertActionLink
              component="a"
              href={saved.prUrl}
              target="_blank"
              rel="noopener noreferrer"
              icon={<ExternalLinkAltIcon />}
              iconPosition="end"
            >
              <FormattedMessage
                {...literalMessages.viewPullRequestOnGithubbd81e}
              />
            </AlertActionLink>
          }
          className="pf-v6-u-mb-sm"
        />
      )}

      {error && !isReviewOpen && (
        <Alert
          variant="danger"
          isInline
          title={
            error.isConflict
              ? i18nIntl.formatMessage(
                  literalMessages.thePullRequestChangedSinceItWasLoaded8c883
                )
              : i18nIntl.formatMessage(literalMessages.saveFailed0a444)
          }
          actionLinks={
            <AlertActionLink onClick={openReview}>
              <FormattedMessage {...literalMessages.reviewChangesd174d} />
            </AlertActionLink>
          }
          className="pf-v6-u-mb-sm lr-c-multi-edit__pre-wrap"
        >
          {error.message}
        </Alert>
      )}

      {isEmpty ? (
        <EmptyState
          titleText={i18nIntl.formatMessage(
            literalMessages.editSeveralLearningResourcesInOnePullRequest27ac5
          )}
          headingLevel="h3"
          icon={CubesIcon}
          className="lr-c-multi-edit__empty"
        >
          <EmptyStateBody>
            <FormattedMessage
              {...literalMessages.pickExistingResourcesFromTheRepositoryCreateNew78be8}
            />
          </EmptyStateBody>
          <EmptyStateFooter>
            <EmptyStateActions>
              <Button variant="primary" onClick={() => setPickerOpen(true)}>
                <FormattedMessage {...literalMessages.chooseResourcese7e25} />
              </Button>
              <Button variant="secondary" onClick={() => setNewOpen(true)}>
                <FormattedMessage {...literalMessages.newResource2ef27} />
              </Button>
            </EmptyStateActions>
            <EmptyStateActions>
              <Button variant="link" onClick={() => setOpenPROpen(true)}>
                <FormattedMessage {...literalMessages.continueAnOpenPr3cdab} />
              </Button>
            </EmptyStateActions>
          </EmptyStateFooter>
        </EmptyState>
      ) : (
        <div className="lr-c-multi-edit__body">
          <ResourceSidebar
            resources={state.resources}
            activeName={state.activeName}
            onSelect={(name) => dispatch({ type: 'setActive', name })}
            onRemove={(name) => requestRemove([name])}
            removals={state.removals}
            onUndoRemoval={(name) => dispatch({ type: 'undoRemoval', name })}
            deletions={state.deletions}
            onUndoDeletion={(name) => dispatch({ type: 'undoDeletion', name })}
            deleted={state.deleted}
            restorations={state.restorations}
            onRestore={(name) => dispatch({ type: 'restoreDeleted', name })}
            onUndoRestore={(name) => dispatch({ type: 'undoRestore', name })}
          />

          {!active && (
            <EmptyState
              titleText={i18nIntl.formatMessage(
                literalMessages.noResourcesOpen0f022
              )}
              headingLevel="h3"
              className="lr-c-multi-edit__empty"
            >
              <EmptyStateBody>
                {hasPendingWork
                  ? i18nIntl.formatMessage(
                      literalMessages.saveToApplyThePendingChangesOrChoose27b86
                    )
                  : i18nIntl.formatMessage(
                      literalMessages.thisPrDeletesTheResourcesListedRestoreOnefc93a
                    )}
              </EmptyStateBody>
            </EmptyState>
          )}

          {active && (
            <section
              className="lr-c-multi-edit__stage"
              aria-label={resourceTitle(active)}
            >
              <div className="lr-c-multi-edit__stage-header">
                <div className="lr-c-multi-edit__stage-heading">
                  <div className="lr-c-multi-edit__stage-title">
                    <Title headingLevel="h3" size="lg">
                      {resourceTitle(active)}
                    </Title>
                    {activeKind && (
                      <Label color={activeKind.tagColor} isCompact>
                        {activeKind.displayName}
                      </Label>
                    )}
                    {active.isNew ? (
                      <Label color="blue" isCompact>
                        <FormattedMessage {...literalMessages.new6403f} />
                      </Label>
                    ) : (
                      hasUnsavedChanges(active) && (
                        <Label color="orange" isCompact>
                          <FormattedMessage {...literalMessages.unsaved2ab06} />
                        </Label>
                      )
                    )}
                  </div>
                  <code
                    className="lr-c-multi-edit__path"
                    title={`${active.path}/${
                      activeMovesTo ? ` → ${activeMovesTo}/` : ''
                    }`}
                  >
                    {active.path}/{activeMovesTo && ` → ${activeMovesTo}/`}
                  </code>
                </div>
                <div className="lr-c-multi-edit__stage-actions">
                  <Button
                    variant="link"
                    isInline
                    isDisabled={active.buffer === active.baseline}
                    onClick={() =>
                      dispatch({ type: 'discard', name: active.name })
                    }
                  >
                    <FormattedMessage
                      {...literalMessages.discardChangesfa8fc}
                    />
                  </Button>
                  <ResourceActions
                    isOpen={isActionsOpen}
                    onOpenChange={(open) => {
                      setActionsOpen(open);
                      // A failed first load is retried when it matters.
                      if (open && catalog === null && !catalogLoading) {
                        loadCatalog();
                      }
                    }}
                    title={resourceTitle(active)}
                    items={[
                      {
                        label: active.isNew
                          ? i18nIntl.formatMessage(
                              literalMessages.discardNewResourceefd00
                            )
                          : i18nIntl.formatMessage(
                              literalMessages.closeResourcecfc01
                            ),
                        onClick: () => requestRemove([active.name]),
                      },
                      ...(state.pr && isInPR(state, active.name)
                        ? [
                            {
                              label: isAddedByPR(active)
                                ? i18nIntl.formatMessage(
                                    literalMessages.removeFromPrUndoAddition55f8d
                                  )
                                : i18nIntl.formatMessage(
                                    literalMessages.removeChangesFromPrdefee
                                  ),
                              onClick: () => setPendingRemoval([active.name]),
                            },
                          ]
                        : []),
                      ...(canDelete(active)
                        ? [
                            {
                              // Staged until the next save and undone from
                              // the sidebar, so it needs no confirmation.
                              label: i18nIntl.formatMessage(
                                literalMessages.deleteResource00c03
                              ),
                              isDanger: true,
                              onClick: () =>
                                dispatch({
                                  type: 'deleteResource',
                                  name: active.name,
                                }),
                            },
                          ]
                        : []),
                    ]}
                  />
                  <ToggleGroup
                    aria-label={i18nIntl.formatMessage(
                      literalMessages.layout972ad
                    )}
                    isCompact
                  >
                    <ToggleGroupItem
                      icon={<CodeIcon />}
                      text={i18nIntl.formatMessage(literalMessages.editorc7e9f)}
                      aria-label={i18nIntl.formatMessage(
                        literalMessages.editorc7e9f
                      )}
                      buttonId="mr-view-editor"
                      isSelected={view === 'editor'}
                      onChange={() => setView('editor')}
                    />
                    <ToggleGroupItem
                      icon={<ColumnsIcon />}
                      text={i18nIntl.formatMessage(literalMessages.splitfc823)}
                      aria-label={i18nIntl.formatMessage(
                        literalMessages.splitfc823
                      )}
                      buttonId="mr-view-split"
                      isSelected={view === 'split'}
                      onChange={() => setView('split')}
                    />
                    <ToggleGroupItem
                      icon={<EyeIcon />}
                      text={i18nIntl.formatMessage(
                        literalMessages.previewf1fbb
                      )}
                      aria-label={i18nIntl.formatMessage(
                        literalMessages.previewf1fbb
                      )}
                      buttonId="mr-view-preview"
                      isSelected={view === 'preview'}
                      onChange={() => setView('preview')}
                    />
                  </ToggleGroup>
                </div>
              </div>

              <div className={`lr-c-multi-edit__panes pf-m-${view}`}>
                {/* Hidden rather than unmounted, so undo history survives. */}
                <div className="lr-c-multi-edit__editor-pane">
                  {active.layout !== 'combined' && (
                    <Alert
                      variant="info"
                      isInline
                      isPlain
                      title={`Editing ${
                        (active.layout === 'content'
                          ? active.content
                          : active.metadata
                        )?.name
                      } on its own`}
                      className="pf-v6-u-mb-sm"
                    >
                      {active.metadataSkipped === 'tags-differ'
                        ? `This file and ${active.metadata?.name} list different tags, so only this file is edited here and ${active.metadata?.name} is left untouched. Make the two tag lists match to edit them together.`
                        : active.metadataSkipped === 'unmergeable'
                        ? `${active.metadata?.name} could not be merged into this view, so it is left untouched.`
                        : active.layout === 'metadata'
                        ? i18nIntl.formatMessage(
                            literalMessages.thisResourceHasNoContentFileb59b2
                          )
                        : i18nIntl.formatMessage(
                            literalMessages.thisResourceHasNoMetadataFile6ff13
                          )}
                    </Alert>
                  )}
                  <ResourceIssues
                    issues={activeIssues}
                    blocks={i18nIntl.formatMessage(literalMessages.savinge7912)}
                    onGoToLine={(line) => revealLine(editorRef.current, line)}
                  />
                  <div className="lr-c-multi-edit__editor">
                    <Editor
                      height="100%"
                      language="yaml"
                      theme="vs"
                      // A model per resource keeps undo, cursor and scroll.
                      path={`${active.path}/combined.yaml`}
                      value={active.buffer}
                      onChange={(value) =>
                        dispatch({
                          type: 'edit',
                          name: active.name,
                          buffer: value ?? '',
                        })
                      }
                      beforeMount={configureMonacoEnvironment}
                      onMount={handleEditorMount}
                      options={{
                        automaticLayout: true,
                        minimap: { enabled: false },
                        scrollBeyondLastLine: false,
                        wordWrap: 'on',
                        fontSize: 14,
                        tabSize: 2,
                      }}
                    />
                  </div>
                </div>
                {view !== 'editor' && (
                  <ResourcePreview
                    resource={active}
                    filterMap={filterMap}
                    stageKey={
                      previewStages[active.name] ??
                      i18nIntl.formatMessage(literalMessages.card2ab05)
                    }
                    onStageKeyChange={(key) =>
                      setPreviewStages((stages) => ({
                        ...stages,
                        [active.name]: key,
                      }))
                    }
                  />
                )}
              </div>
            </section>
          )}
        </div>
      )}

      <ResourcePickerModal
        isOpen={isPickerOpen}
        onClose={() => setPickerOpen(false)}
        onAdd={(resources, baseSha) =>
          dispatch({ type: 'addResources', resources, baseSha })
        }
        onCloseResources={requestRemove}
        state={state}
        catalog={catalog ?? []}
        catalogLoading={catalogLoading}
        catalogError={catalogError}
        onReloadCatalog={loadCatalog}
        onDelete={(name, snapshot, baseSha) =>
          dispatch({ type: 'deleteResource', name, snapshot, baseSha })
        }
        onUndoDeletion={(name) => dispatch({ type: 'undoDeletion', name })}
        onRestore={(name) => dispatch({ type: 'restoreDeleted', name })}
        onUndoRestore={(name) => dispatch({ type: 'undoRestore', name })}
      />
      <NewResourceModal
        isOpen={isNewOpen}
        onClose={() => setNewOpen(false)}
        onCreate={(name, buffer) =>
          dispatch({ type: 'createResource', name, buffer })
        }
        taken={state.resources.flatMap((r) => {
          const target = renameTarget(r);
          return target ? [r.name, target] : [r.name];
        })}
        filterData={filterData}
      />
      <OpenPRModal
        isOpen={isOpenPROpen}
        onClose={() => setOpenPROpen(false)}
        onLoad={(workspace) => {
          clearError();
          clearSaved();
          setSavedAt(null);
          dispatch({ type: 'loadPR', workspace });
        }}
        unsavedCount={pending}
      />
      <ReviewChangesModal
        isOpen={isReviewOpen}
        onClose={() => setReviewOpen(false)}
        onSave={handleSave}
        state={state}
        saving={saving}
        error={error}
      />
      <RemoveResourcesModal
        resources={state.resources.filter((r) =>
          pendingRemoval.includes(r.name)
        )}
        pr={state.pr}
        inPR={state.prResources}
        addedByPR={state.resources.filter(isAddedByPR).map((r) => r.name)}
        onRemoveFromPR={() => {
          dispatch({ type: 'removeFromPR', names: pendingRemoval });
          setPendingRemoval([]);
        }}
        onClose={() => {
          dispatch({ type: 'removeResources', names: pendingRemoval });
          setPendingRemoval([]);
        }}
        onCancel={() => setPendingRemoval([])}
      />
      <span className="pf-v6-screen-reader" aria-live="polite">
        {saving
          ? i18nIntl.formatMessage(literalMessages.savingChanges21fc9)
          : ''}
      </span>
    </div>
  );
};

type ResourceAction = {
  label: string;
  onClick: () => void;
  isDanger?: boolean;
};

/** The active resource's actions: close it, take it out of the PR, delete it. */
const ResourceActions: React.FC<{
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  title: string;
  items: ResourceAction[];
}> = ({ isOpen, onOpenChange, title, items }) => (
  <Dropdown
    isOpen={isOpen}
    onOpenChange={onOpenChange}
    onSelect={() => onOpenChange(false)}
    popperProps={{ position: 'right' }}
    toggle={(ref) => (
      <MenuToggle
        ref={ref}
        variant="plain"
        isExpanded={isOpen}
        onClick={() => onOpenChange(!isOpen)}
        aria-label={`Actions for ${title}`}
        icon={<EllipsisVIcon />}
      />
    )}
  >
    <DropdownList>
      {items.map((item) => (
        <React.Fragment key={item.label}>
          {item.isDanger && <Divider component="li" />}
          <DropdownItem isDanger={item.isDanger} onClick={item.onClick}>
            {item.label}
          </DropdownItem>
        </React.Fragment>
      ))}
    </DropdownList>
  </Dropdown>
);

export default MultiEditWorkspace;
