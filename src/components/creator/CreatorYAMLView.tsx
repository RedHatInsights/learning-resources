import { literalMessages } from '../../Messages';
import { FormattedMessage, useIntl } from 'react-intl';
import React, {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Alert,
  Button,
  DataList,
  DataListCell,
  DataListItem,
  DataListItemCells,
  DataListItemRow,
  Divider,
  Flex,
  FlexItem,
  FormGroup,
  Label,
  MenuToggle,
  MenuToggleElement,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  PageSection,
  SearchInput,
  Select,
  SelectGroup,
  SelectList,
  SelectOption,
  Spinner,
  ToggleGroup,
  ToggleGroupItem,
  Tooltip,
} from '@patternfly/react-core';
import {
  CodeBranchIcon,
  DownloadIcon,
  FileImportIcon,
  UploadIcon,
} from '@patternfly/react-icons';
import {
  BATCH_BRANCH_PREFIX,
  CreatorPREntry,
  RepoQuickstartEntry,
  getCreatorPR,
  getRepoQuickstartContent,
  listCreatorPRs,
  listRepoQuickstarts,
} from '../../utils/createQuickstartPR';
import Editor, { Monaco, OnMount } from '@monaco-editor/react';
import YAML from 'yaml';
import { QuickStartSpec } from '@patternfly/quickstarts';
import { downloadFile } from '@redhat-cloud-services/frontend-components-utilities/helpers';
import { ExtendedQuickstart } from '../../utils/fetchQuickstarts';
import { CreatorWizardContext } from './context';
import { useCreatePR } from './useCreatePR';
import { ALL_KIND_ENTRIES, ItemKind } from './meta';
import { FilterData } from '../../utils/FiltersCategoryInterface';
import { useFlag } from '@unleash/proxy-client-react';
import CreatePRModal from './CreatePRModal';
import { quickstartYamlFromFiles } from './hydrateFromFiles';
import './CreatorYAMLView.scss';
import { DEFAULT_QUICKSTART_YAML } from '../../data/quickstart-templates';
import ResourceIssues from './ResourceIssues';
import { revealLine, setIssueMarkers } from './issueMarkers';
import {
  ResourceIssue,
  blockingIssues,
  validateResource,
  withoutExistingErrors,
} from './validateResource';

const PLACEHOLDER_YAML =
  '# YAML Quickstart Definition\n# Start typing or paste your YAML here\n';

const isUserContent = (content: string): boolean => {
  const trimmed = content.trim();
  return trimmed !== '' && content !== PLACEHOLDER_YAML;
};

const normalizeKindLabel = (value: string) =>
  value.toLowerCase().replace(/\s+/g, '');

/**
 * Detect ItemKind from spec.type.text by matching against known display names.
 * Normalizes whitespace so "Quick start" matches "Quickstart", etc.
 */
function detectKind(
  spec: Record<string, unknown> | undefined
): ItemKind | null {
  const typeObj = spec?.type as Record<string, unknown> | undefined;
  const typeText = typeObj?.text;
  if (typeof typeText !== 'string') return null;

  for (const [kind, meta] of ALL_KIND_ENTRIES) {
    if (normalizeKindLabel(meta.displayName) === normalizeKindLabel(typeText)) {
      return kind;
    }
  }
  return null;
}

/**
 * Serialize current QuickStart state to a YAML string for the editor.
 */
function serializeToYaml(
  quickStart: ExtendedQuickstart,
  bundles: string[],
  tags: { [kind: string]: string[] }
): string {
  const allTags: Array<{ kind: string; value: string }> = bundles
    .toSorted()
    .map((b) => ({ kind: 'bundle', value: b }));
  Object.entries(tags).forEach(([kind, values]) => {
    values.forEach((value) => allTags.push({ kind, value }));
  });

  // Build document matching the expected YAML structure
  const doc: Record<string, unknown> = {
    apiVersion: quickStart.apiVersion || 'console.openshift.io/v1',
    kind: 'QuickStarts',
    metadata: {
      name: quickStart.metadata.name || 'untitled-quickstart',
      ...(quickStart.metadata.externalDocumentation
        ? { externalDocumentation: true }
        : {}),
      ...(quickStart.metadata.learningPath ? { learningPath: true } : {}),
      ...(quickStart.metadata.otherResource ? { otherResource: true } : {}),
      ...(allTags.length > 0 ? { tags: allTags } : {}),
    },
    spec: {
      version: quickStart.spec.version ?? 0.1,
      ...(quickStart.spec.type
        ? {
            type: {
              text: quickStart.spec.type.text,
              color: quickStart.spec.type.color,
            },
          }
        : {}),
      ...(quickStart.spec.displayName
        ? { displayName: quickStart.spec.displayName }
        : {}),
      icon: quickStart.spec.icon ?? null,
      ...(quickStart.spec.description
        ? { description: quickStart.spec.description }
        : {}),
      ...(quickStart.spec.durationMinutes !== undefined
        ? { durationMinutes: quickStart.spec.durationMinutes }
        : {}),
      ...(quickStart.spec.link
        ? {
            link: {
              text: quickStart.spec.link.text,
              href: quickStart.spec.link.href,
            },
          }
        : {}),
      ...(quickStart.spec.prerequisites?.length
        ? { prerequisites: quickStart.spec.prerequisites }
        : {}),
      ...(quickStart.spec.introduction
        ? { introduction: quickStart.spec.introduction }
        : {}),
      ...(quickStart.spec.tasks?.length
        ? { tasks: quickStart.spec.tasks }
        : {}),
    },
  };

  return YAML.stringify(doc, { lineWidth: 0, nullStr: '~' });
}

/** Bundle entry from chrome.getAvailableBundles() */
export type BundleOption = { id: string; title: string };

/* ------------------------------------------------------------------ */
/*  Standalone bundle selector (not DDF-dependent)                    */
/* ------------------------------------------------------------------ */
const BundleSelector = ({
  bundles,
  selected,
  onChange,
}: {
  bundles: BundleOption[];
  selected: string[];
  onChange: (value: string[]) => void;
}) => {
  const i18nIntl = useIntl();
  const [isOpen, setIsOpen] = useState(false);

  const toggle = (toggleRef: React.Ref<MenuToggleElement>) => (
    <MenuToggle
      ref={toggleRef}
      onClick={() => setIsOpen((o) => !o)}
      isExpanded={isOpen}
      style={{ width: '100%' } as React.CSSProperties}
    >
      {selected.length > 0
        ? `Selected: ${selected.length}`
        : i18nIntl.formatMessage(literalMessages.selectBundlesda9bb)}
    </MenuToggle>
  );

  const handleSelect = (
    _event: unknown,
    value: string | number | undefined
  ) => {
    if (typeof value !== 'string') return;
    const next = selected.includes(value)
      ? selected.filter((v) => v !== value)
      : [...selected, value];
    onChange(next);
  };

  return (
    <FormGroup
      label={i18nIntl.formatMessage(literalMessages.associatedBundleScc28f)}
    >
      <Select
        isOpen={isOpen}
        toggle={toggle}
        onSelect={handleSelect}
        onOpenChange={setIsOpen}
        maxMenuHeight="300px"
      >
        <SelectList>
          {bundles.map((b) => (
            <SelectOption
              key={b.id}
              value={b.id}
              hasCheckbox
              isSelected={selected.includes(b.id)}
            >
              {b.title} ({b.id})
            </SelectOption>
          ))}
        </SelectList>
      </Select>
    </FormGroup>
  );
};

/* ------------------------------------------------------------------ */
/*  Standalone tag selector (not DDF-dependent)                       */
/* ------------------------------------------------------------------ */
const StandaloneTagsSelector = ({
  filterData,
  value,
  onChange,
}: {
  filterData: FilterData;
  value: { [kind: string]: string[] };
  onChange: (value: { [kind: string]: string[] }) => void;
}) => {
  const i18nIntl = useIntl();
  const [isOpen, setIsOpen] = useState(false);

  const selectedCount = useMemo(
    () =>
      Object.values(value).reduce<number>((acc, arr) => acc + arr.length, 0),
    [value]
  );

  const toggle = (toggleRef: React.Ref<MenuToggleElement>) => (
    <MenuToggle
      ref={toggleRef}
      onClick={() => setIsOpen((o) => !o)}
      isExpanded={isOpen}
      style={{ width: '100%' } as React.CSSProperties}
    >
      {selectedCount > 0
        ? `Selected: ${selectedCount}`
        : i18nIntl.formatMessage(literalMessages.selectTagsc3cd7)}
    </MenuToggle>
  );

  const handleSelect = (
    _event: unknown,
    item: { kind: string; value: string }
  ) => {
    const next = { ...value };
    if (!next[item.kind]) next[item.kind] = [];
    if (next[item.kind].includes(item.value)) {
      next[item.kind] = next[item.kind].filter((v) => v !== item.value);
    } else {
      next[item.kind] = [...next[item.kind], item.value];
    }
    onChange(next);
  };

  return (
    <FormGroup
      label={i18nIntl.formatMessage(literalMessages.resourceTagS1e94c)}
    >
      <Select
        isOpen={isOpen}
        toggle={toggle}
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        onSelect={handleSelect as any}
        onOpenChange={setIsOpen}
        maxMenuHeight="400px"
      >
        {filterData.categories.map((category, index) =>
          category.categoryData.map((group) => (
            <React.Fragment key={`${category.categoryId}-${group.group}`}>
              <SelectGroup
                label={`${category.categoryName}${
                  group.group ? ` (${group.group})` : ''
                }`}
              >
                <SelectList>
                  {group.data.map((item) => (
                    <SelectOption
                      hasCheckbox
                      isSelected={
                        value[category.categoryId]?.includes(item.id) ?? false
                      }
                      value={{ value: item.id, kind: category.categoryId }}
                      key={item.id}
                    >
                      {item.filterLabel}
                    </SelectOption>
                  ))}
                </SelectList>
              </SelectGroup>
              {index < filterData.categories.length - 1 && (
                <Divider key={`divider-${index}`} />
              )}
            </React.Fragment>
          ))
        )}
      </Select>
    </FormGroup>
  );
};

export type CreatorYAMLViewProps = {
  onChangeQuickStartSpec?: (newValue: QuickStartSpec) => void;
  onChangeBundles?: (newValue: string[]) => void;
  onChangeTags?: (tags: { [kind: string]: string[] }) => void;
  onChangeMetadataTags?: (tags: Array<{ kind: string; value: string }>) => void;
  onChangeMetadataName?: (name: string) => void;
  onChangeKind?: (kind: ItemKind | null) => void;
  quickStart?: ExtendedQuickstart;
  currentBundles?: string[];
  currentTags?: { [kind: string]: string[] };
  filterData?: FilterData;
  bundles?: BundleOption[];
};

const CreatorYAMLView: React.FC<CreatorYAMLViewProps> = ({
  onChangeQuickStartSpec,
  onChangeBundles,
  onChangeTags,
  onChangeMetadataTags,
  onChangeMetadataName,
  onChangeKind,
  quickStart,
  currentBundles,
  currentTags,
  filterData,
  bundles: bundleOptions,
}) => {
  const i18nIntl = useIntl();
  const { files, setResumePR, setLoadedName } =
    useContext(CreatorWizardContext);

  const showCreatePR = useFlag(
    'platform.learning-resources.quickstarts.git-service'
  );

  const [parsedName, setParsedName] = useState<string | null>(null);
  const {
    prLoading,
    prResult,
    prError,
    canCreatePR,
    handleCreatePR,
    setPrResult,
    setPrError,
    resumePR,
    renameFrom,
  } = useCreatePR(parsedName);

  const [prModalOpen, setPrModalOpen] = useState(false);

  const handleOpenPRModal = () => {
    setPrResult(null);
    setPrError(null);
    setPrModalOpen(true);
  };

  const handleClosePRModal = () => {
    setPrModalOpen(false);
  };

  const [repoModalOpen, setRepoModalOpen] = useState(false);
  const [repoLoadMode, setRepoLoadMode] = useState<'repo' | 'pr'>('repo');
  const [repoQuickstarts, setRepoQuickstarts] = useState<RepoQuickstartEntry[]>(
    []
  );
  const [creatorPRs, setCreatorPRs] = useState<CreatorPREntry[]>([]);
  const [repoLoading, setRepoLoading] = useState(false);
  const [repoSearch, setRepoSearch] = useState('');
  const [repoError, setRepoError] = useState<string | null>(null);
  const [sourceLoading, setSourceLoading] = useState(false);
  const sourceRequest = useRef(0);
  const listRequest = useRef(0);

  // On mount, serialize current state to YAML if we have data from the wizard.
  // This enables switching wizard → YAML without losing data.
  const getInitialYaml = (): string => {
    const hasWizardData =
      !!currentBundles?.length ||
      !!Object.keys(currentTags || {}).length ||
      !!quickStart?.spec.displayName ||
      !!quickStart?.spec.description ||
      quickStart?.spec.durationMinutes !== undefined ||
      !!quickStart?.spec.link?.href ||
      !!quickStart?.spec.prerequisites?.length ||
      !!quickStart?.spec.introduction ||
      !!quickStart?.spec.tasks?.length;

    if (quickStart && hasWizardData) {
      return serializeToYaml(
        quickStart,
        currentBundles || [],
        currentTags || {}
      );
    }
    return PLACEHOLDER_YAML;
  };

  const [yamlContent, setYamlContent] = useState<string>(getInitialYaml);
  const [parseError, setParseError] = useState<string | null>(null);
  const [issues, setIssues] = useState<ResourceIssue[]>([]);
  // The text a repo, PR or file load brought in. Errors it already had are
  // only warnings, so loading a resource never blocks saving it.
  const loadedYamlRef = useRef<string | null>(null);
  const editorRef = useRef<Parameters<OnMount>[0] | null>(null);
  const monacoRef = useRef<Monaco | null>(null);

  useEffect(() => {
    setIssueMarkers(editorRef.current, monacoRef.current, issues);
  }, [issues]);

  const checkYaml = (content: string) => {
    const found = validateResource(content, 'content');
    const loaded = loadedYamlRef.current;
    setIssues(
      loaded === null
        ? found
        : withoutExistingErrors(found, validateResource(loaded, 'content'))
    );
  };

  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  // Keep a ref to latest yamlContent so the unmount cleanup can flush it
  const yamlContentRef = useRef<string>(yamlContent);
  useEffect(() => {
    yamlContentRef.current = yamlContent;
  }, [yamlContent]);

  // Parse initial YAML on mount so parsedName is set when wizard data is present
  const initialYamlRef = useRef(true);
  useEffect(() => {
    if (initialYamlRef.current && isUserContent(yamlContent)) {
      parseAndUpdateQuickstart(yamlContent);
    }
    initialYamlRef.current = false;
  }, []);

  const configureMonacoEnvironment = () => {
    // Disable Monaco workers to prevent CDN fetching in CI environments
    self.MonacoEnvironment = {
      getWorker() {
        return new Worker(
          URL.createObjectURL(
            new Blob(['self.onmessage = () => {}'], { type: 'text/javascript' })
          )
        );
      },
    };
  };

  const parseAndUpdateQuickstart = (content: string) => {
    checkYaml(content);
    try {
      // Duplicate keys are only a warning: the repository reads them.
      const parsed = YAML.parse(content, { uniqueKeys: false });

      if (!parsed) {
        setParseError('Empty YAML content');
        return false;
      }

      // Extract metadata
      const metadata = parsed.metadata || {};
      const spec = parsed.spec || {};

      // Build the quickstart object
      const quickstartObj: ExtendedQuickstart = {
        apiVersion: parsed.apiVersion || 'console.openshift.io/v1',
        metadata: {
          name: metadata.name || 'untitled-quickstart',
          tags: metadata.tags || [],
          ...(metadata.externalDocumentation
            ? { externalDocumentation: true }
            : {}),
          ...(metadata.learningPath ? { learningPath: true } : {}),
          ...(metadata.otherResource ? { otherResource: true } : {}),
        },
        spec: {
          version: spec.version ?? 0.1,
          displayName: spec.displayName || '',
          description: spec.description || '',
          icon: spec.icon ?? null,
          type: spec.type,
          durationMinutes: spec.durationMinutes,
          link: spec.link,
          prerequisites: spec.prerequisites,
          introduction: spec.introduction,
          tasks: spec.tasks,
        },
      };

      // Update state
      setParseError(null);

      const name = metadata.name || null;
      if (name !== parsedName) {
        setParsedName(name);
      }

      // Detect and propagate kind from spec.type
      const detectedKind = detectKind(spec);
      if (onChangeKind) {
        onChangeKind(detectedKind);
      }

      // Extract bundles and tags
      const bundles: string[] = [];
      const tagsByKind: { [kind: string]: string[] } = {};

      if (Array.isArray(metadata.tags)) {
        metadata.tags.forEach((tag: { kind?: string; value?: string }) => {
          if (tag.kind === 'bundle' && tag.value) {
            bundles.push(tag.value);
          } else if (tag.kind && tag.value) {
            if (!tagsByKind[tag.kind]) {
              tagsByKind[tag.kind] = [];
            }
            tagsByKind[tag.kind].push(tag.value);
          }
        });
      }

      // Call the callbacks with updated data
      if (onChangeBundles) {
        onChangeBundles(bundles);
      }
      if (onChangeTags) {
        onChangeTags(tagsByKind);
      }
      // Update metadata.tags directly so findQuickstartFilterTags can read them
      if (onChangeMetadataTags) {
        onChangeMetadataTags(metadata.tags || []);
      }
      // The editor owns `metadata.name`, so it has to reach the parent too —
      // otherwise the generated files keep re-slugging from the title and the
      // PR directory ends up naming something the YAML does not. An empty
      // string means the document has no name, which lets the title drive the
      // slug again.
      if (onChangeMetadataName) {
        onChangeMetadataName(
          typeof metadata.name === 'string' ? metadata.name : ''
        );
      }
      if (onChangeQuickStartSpec) {
        onChangeQuickStartSpec(quickstartObj.spec);
      }
      return true;
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Invalid YAML syntax';
      setParseError(errorMessage);
      // Keep using the last valid quickstart state on error
      return false;
    }
  };

  const handleEditorChange = (value: string | undefined) => {
    const content = value || '';
    setYamlContent(content);

    // Clear existing timer
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    // Set new debounced update (200ms delay)
    debounceTimerRef.current = setTimeout(() => {
      parseAndUpdateQuickstart(content);
    }, 200);
  };

  // On unmount, flush any pending debounced parse so the parent state is
  // up-to-date before the wizard tab mounts.
  useEffect(() => {
    return () => {
      sourceRequest.current++;
      listRequest.current++;
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
        debounceTimerRef.current = null;
        parseAndUpdateQuickstart(yamlContentRef.current);
      }
    };
  }, []);

  const confirmOverwriteIfDirty = (message: string): boolean => {
    if (!isUserContent(yamlContent)) return true;
    return window.confirm(message);
  };

  const handleLoadSample = () => {
    if (
      !confirmOverwriteIfDirty(
        'This will overwrite your current work. Are you sure?'
      )
    )
      return;
    cancelPendingParse();
    setResumePR(null);
    setLoadedName(null);
    loadedYamlRef.current = null;
    setYamlContent(DEFAULT_QUICKSTART_YAML);
    parseAndUpdateQuickstart(DEFAULT_QUICKSTART_YAML);
  };

  const handleLoadFromFile = () => {
    if (
      !confirmOverwriteIfDirty(
        'Loading a file will overwrite your current work. Are you sure?'
      )
    )
      return;
    fileInputRef.current?.click();
  };

  const handleFileSelected = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    cancelPendingParse();
    setResumePR(null);
    setLoadedName(null);
    setSourceLoading(true);
    const request = ++sourceRequest.current;
    const reader = new FileReader();
    reader.onload = (e) => {
      if (request !== sourceRequest.current) return;
      const content = e.target?.result;
      if (typeof content === 'string') {
        loadedYamlRef.current = content;
        setYamlContent(content);
        parseAndUpdateQuickstart(content);
      }
      setSourceLoading(false);
    };
    reader.onerror = () => {
      if (request !== sourceRequest.current) return;
      setParseError(
        `Failed to read file: ${reader.error?.message ?? 'unknown error'}`
      );
      setSourceLoading(false);
    };
    reader.readAsText(file);

    // Reset file input so the same file can be re-selected
    event.target.value = '';
  };

  const handleDownload = () => {
    files.forEach((file) => {
      const dotIndex = file.name.lastIndexOf('.');
      const baseName =
        dotIndex !== -1 ? file.name.substring(0, dotIndex) : file.name;
      const extension =
        dotIndex !== -1 ? file.name.substring(dotIndex + 1) : 'txt';
      downloadFile(file.content, baseName, extension);
    });
  };

  const loadRepoSources = async (mode: 'repo' | 'pr') => {
    const request = ++listRequest.current;
    setRepoLoading(true);
    setRepoError(null);
    setRepoSearch('');
    try {
      if (mode === 'pr') {
        // Batch PRs belong to Edit multiple resources, as in SourceSelector.
        const prs = (await listCreatorPRs()).filter(
          (pr) => !pr.branchName.startsWith(BATCH_BRANCH_PREFIX)
        );
        if (request === listRequest.current) setCreatorPRs(prs);
      } else {
        const entries = await listRepoQuickstarts();
        if (request === listRequest.current) setRepoQuickstarts(entries);
      }
    } catch (err) {
      if (request === listRequest.current) {
        setRepoError(
          err instanceof Error ? err.message : 'Failed to load sources'
        );
      }
    } finally {
      if (request === listRequest.current) setRepoLoading(false);
    }
  };

  const handleOpenRepoModal = () => {
    setRepoModalOpen(true);
    void loadRepoSources(repoLoadMode);
  };

  const handleRepoModeChange = async (next: 'repo' | 'pr') => {
    if (next === repoLoadMode) return;
    setRepoLoadMode(next);
    await loadRepoSources(next);
  };

  const cancelPendingParse = () => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
  };

  const handleLoadSource = async (
    source: { name: string } | { number: number }
  ) => {
    const request = ++sourceRequest.current;
    cancelPendingParse();
    setRepoModalOpen(false);
    setResumePR(null);
    setLoadedName(null);
    setSourceLoading(true);
    try {
      const content =
        'number' in source
          ? await getCreatorPR(source.number)
          : await getRepoQuickstartContent(source.name);
      if (request !== sourceRequest.current) return;
      const finalContent = quickstartYamlFromFiles(content.files);
      loadedYamlRef.current = finalContent;
      setYamlContent(finalContent);
      if (parseAndUpdateQuickstart(finalContent)) {
        setLoadedName(
          'number' in content ? content.slug || null : content.name || null
        );
        if ('number' in content) {
          setResumePR({
            number: content.number,
            branchName: content.branchName,
            slug: content.slug,
          });
        }
      }
    } catch (err) {
      if (request === sourceRequest.current) {
        setParseError(
          err instanceof Error ? err.message : 'Failed to load source'
        );
      }
    } finally {
      if (request === sourceRequest.current) setSourceLoading(false);
    }
  };

  const filteredRepoQuickstarts = repoQuickstarts.filter(
    (qs) =>
      qs.name.toLowerCase().includes(repoSearch.toLowerCase()) ||
      qs.displayName.toLowerCase().includes(repoSearch.toLowerCase())
  );

  const filteredCreatorPRs = creatorPRs.filter(
    (pr) =>
      pr.title.toLowerCase().includes(repoSearch.toLowerCase()) ||
      String(pr.number).includes(repoSearch.toLowerCase()) ||
      (pr.slug ?? '').toLowerCase().includes(repoSearch.toLowerCase())
  );

  /**
   * Update the metadata.tags section inside the current YAML editor content
   * when bundles or tags are changed via the UI selectors.
   */
  const updateYamlTags = useCallback(
    (newBundles: string[], newTags: { [kind: string]: string[] }) => {
      try {
        const parsed = YAML.parse(yamlContentRef.current);
        if (!parsed || typeof parsed !== 'object') return;
        if (!parsed.metadata) parsed.metadata = {};

        const allTags: Array<{ kind: string; value: string }> = newBundles
          .toSorted()
          .map((b) => ({ kind: 'bundle', value: b }));
        Object.entries(newTags).forEach(([kind, values]) => {
          values.forEach((value) => allTags.push({ kind, value }));
        });

        parsed.metadata.tags = allTags.length > 0 ? allTags : undefined;

        const newYaml = YAML.stringify(parsed, { lineWidth: 0 });
        setYamlContent(newYaml);
        // Also update parent state immediately (no debounce)
        parseAndUpdateQuickstart(newYaml);
      } catch {
        // YAML is invalid — only update parent state via callbacks
      }
    },
    []
  );

  const handleBundlesChange = useCallback(
    (newBundles: string[]) => {
      updateYamlTags(newBundles, currentTags || {});
    },
    [currentTags, updateYamlTags]
  );

  const handleTagsChange = useCallback(
    (newTags: { [kind: string]: string[] }) => {
      updateYamlTags(currentBundles || [], newTags);
    },
    [currentBundles, updateYamlTags]
  );

  const hasMetadataSelectors =
    (bundleOptions && bundleOptions.length > 0) || filterData;

  const hasBlockingIssues = blockingIssues(issues).length > 0;
  const canDownload =
    isUserContent(yamlContent) && !parseError && files.length > 0;

  return (
    <PageSection className="lr-c-creator-yaml-view">
      {parseError && (
        <Alert
          variant="warning"
          title={i18nIntl.formatMessage(literalMessages.yamlParseErrorc5703)}
          className="pf-v6-u-mb-md"
          isInline
        >
          <FormattedMessage
            {...literalMessages.showingPreviousValidStateInPreviewd84bd}
            values={{ value1: parseError }}
          />
        </Alert>
      )}
      {!parseError && (
        <ResourceIssues
          issues={issues}
          blocks={i18nIntl.formatMessage(
            literalMessages.creatingAPullRequest9f148
          )}
          onGoToLine={(line) => revealLine(editorRef.current, line)}
        />
      )}
      <Flex
        spaceItems={{ default: 'spaceItemsSm' }}
        className="lr-c-creator-yaml-view__toolbar"
      >
        <FlexItem>
          <Button
            variant="secondary"
            icon={<FileImportIcon />}
            onClick={handleLoadSample}
            isDisabled={sourceLoading}
            size="sm"
          >
            <FormattedMessage {...literalMessages.loadSampleTemplate633ab} />
          </Button>
        </FlexItem>
        <FlexItem>
          <Button
            variant="secondary"
            icon={<UploadIcon />}
            onClick={handleLoadFromFile}
            isDisabled={sourceLoading}
            size="sm"
          >
            <FormattedMessage {...literalMessages.loadFromFile20048} />
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".yaml,.yml"
            onChange={handleFileSelected}
            style={{ display: 'none' }}
            data-testid="yaml-file-input"
          />
        </FlexItem>
        {!showCreatePR && (
          <FlexItem>
            <Tooltip
              content={i18nIntl.formatMessage(
                literalMessages.downloadMetadataYamlAndQuickstartYamlFilesSame95a99
              )}
              position="top"
            >
              <Button
                variant="primary"
                icon={<DownloadIcon />}
                onClick={handleDownload}
                size="sm"
                isDisabled={!canDownload}
              >
                <FormattedMessage
                  {...literalMessages.downloadFiles138e1}
                  values={{ value1: files.length }}
                />
              </Button>
            </Tooltip>
          </FlexItem>
        )}
        {showCreatePR && (
          <FlexItem>
            <Button
              variant="secondary"
              icon={<UploadIcon />}
              onClick={handleOpenRepoModal}
              isDisabled={sourceLoading}
              size="sm"
            >
              <FormattedMessage {...literalMessages.loadFromRepo3f5d1} />
            </Button>
          </FlexItem>
        )}
        {showCreatePR && parsedName && parsedName !== 'untitled-quickstart' && (
          <FlexItem>
            <Label color="blue">
              <FormattedMessage
                {...literalMessages.editingde2e3}
                values={{ value1: parsedName }}
              />
            </Label>
          </FlexItem>
        )}
      </Flex>
      {hasMetadataSelectors && (
        <Flex
          className="lr-c-creator-yaml-view__metadata"
          direction={{ default: 'column', md: 'row' }}
          gap={{ default: 'gapSm' }}
        >
          {bundleOptions && bundleOptions.length > 0 && (
            <FlexItem flex={{ default: 'flex_1' }}>
              <BundleSelector
                bundles={bundleOptions}
                selected={currentBundles || []}
                onChange={handleBundlesChange}
              />
            </FlexItem>
          )}
          {filterData && (
            <FlexItem flex={{ default: 'flex_1' }}>
              <StandaloneTagsSelector
                filterData={filterData}
                value={currentTags || {}}
                onChange={handleTagsChange}
              />
            </FlexItem>
          )}
        </Flex>
      )}
      <div className="lr-c-creator-yaml-view__editor">
        <Editor
          height="100%"
          language="yaml"
          theme="vs"
          value={yamlContent}
          onChange={handleEditorChange}
          beforeMount={configureMonacoEnvironment}
          onMount={(editor, monaco) => {
            editorRef.current = editor;
            monacoRef.current = monaco;
            setIssueMarkers(editor, monaco, issues);
          }}
          options={{
            automaticLayout: true,
            minimap: { enabled: true },
            scrollBeyondLastLine: false,
            wordWrap: 'on',
            fontSize: 14,
            lineNumbers: 'on',
            folding: true,
            renderWhitespace: 'selection',
          }}
        />
      </div>
      {showCreatePR && (
        <Flex
          spaceItems={{ default: 'spaceItemsSm' }}
          className="lr-c-creator-yaml-view__toolbar"
          alignItems={{ default: 'alignItemsCenter' }}
        >
          <FlexItem>
            <Tooltip
              content={i18nIntl.formatMessage(
                literalMessages.downloadMetadataYamlAndQuickstartYamlFilesSame95a99
              )}
              position="top"
            >
              <Button
                variant="primary"
                icon={<DownloadIcon />}
                onClick={handleDownload}
                size="sm"
                isDisabled={!canDownload}
              >
                <FormattedMessage
                  {...literalMessages.downloadFiles138e1}
                  values={{ value1: files.length }}
                />
              </Button>
            </Tooltip>
          </FlexItem>
          <FlexItem>
            <Tooltip
              content={
                hasBlockingIssues
                  ? i18nIntl.formatMessage(
                      literalMessages.fixTheProblemsListedAboveTheEditorFirst8a9d7
                    )
                  : i18nIntl.formatMessage(
                      literalMessages.submitQuickstartYamlAsAGithubPullRequest6ebe4
                    )
              }
              position="top"
            >
              <Button
                variant="primary"
                icon={<CodeBranchIcon />}
                onClick={handleOpenPRModal}
                size="sm"
                isDisabled={
                  !canCreatePR ||
                  !canDownload ||
                  hasBlockingIssues ||
                  sourceLoading
                }
              >
                {resumePR
                  ? i18nIntl.formatMessage(literalMessages.updatePr71b8c)
                  : i18nIntl.formatMessage(literalMessages.createPrab28e)}
              </Button>
            </Tooltip>
          </FlexItem>
        </Flex>
      )}
      {showCreatePR && parsedName && (
        <CreatePRModal
          isOpen={prModalOpen}
          onClose={handleClosePRModal}
          onConfirm={handleCreatePR}
          quickstartName={parsedName}
          prLoading={prLoading}
          prResult={prResult}
          prError={prError}
          isContinuePR={!!resumePR}
          renameFrom={renameFrom}
        />
      )}
      {showCreatePR && (
        <Modal
          isOpen={repoModalOpen}
          onClose={() => setRepoModalOpen(false)}
          aria-label={i18nIntl.formatMessage(
            literalMessages.loadFromRepository8b0f0
          )}
          variant="medium"
        >
          <ModalHeader
            title={i18nIntl.formatMessage(
              literalMessages.loadFromRepository8b0f0
            )}
          />
          <ModalBody>
            <ToggleGroup
              aria-label={i18nIntl.formatMessage(
                literalMessages.loadSourceTypeb5cde
              )}
              className="pf-v6-u-mb-md"
            >
              <ToggleGroupItem
                text={i18nIntl.formatMessage(
                  literalMessages.fromRepository7d8c0
                )}
                buttonId="yaml-load-repo"
                isSelected={repoLoadMode === 'repo'}
                onChange={(_e, selected) => {
                  if (selected) void handleRepoModeChange('repo');
                }}
              />
              <ToggleGroupItem
                text={i18nIntl.formatMessage(
                  literalMessages.continueOpenPra49cf
                )}
                buttonId="yaml-load-pr"
                isSelected={repoLoadMode === 'pr'}
                onChange={(_e, selected) => {
                  if (selected) void handleRepoModeChange('pr');
                }}
              />
            </ToggleGroup>
            <SearchInput
              placeholder={
                repoLoadMode === 'pr'
                  ? i18nIntl.formatMessage(literalMessages.searchOpenPrs8b2bb)
                  : i18nIntl.formatMessage(
                      literalMessages.searchQuickstarts2f9df
                    )
              }
              value={repoSearch}
              onChange={(_event, value) => setRepoSearch(value)}
              onClear={() => setRepoSearch('')}
              className="pf-v6-u-mb-md"
            />
            {repoLoading && <Spinner size="lg" />}
            {repoError && (
              <Alert
                variant="danger"
                title={i18nIntl.formatMessage(literalMessages.error7f2f6)}
                isInline
              >
                {repoError}
              </Alert>
            )}
            {!repoLoading && !repoError && repoLoadMode === 'repo' && (
              <DataList
                aria-label={i18nIntl.formatMessage(
                  literalMessages.repositoryQuickstartsd5161
                )}
                isCompact
              >
                {filteredRepoQuickstarts.map((qs) => (
                  <DataListItem key={qs.name}>
                    <DataListItemRow>
                      <DataListItemCells
                        dataListCells={[
                          <DataListCell key="name">
                            <Button
                              variant="link"
                              isInline
                              onClick={() =>
                                handleLoadSource({ name: qs.name })
                              }
                            >
                              {qs.displayName || qs.name}
                            </Button>
                          </DataListCell>,
                        ]}
                      />
                    </DataListItemRow>
                  </DataListItem>
                ))}
                {filteredRepoQuickstarts.length === 0 && (
                  <DataListItem key="empty">
                    <DataListItemRow>
                      <DataListItemCells
                        dataListCells={[
                          <DataListCell key="empty-msg">
                            <FormattedMessage
                              {...literalMessages.noQuickstartsFounda3833}
                            />
                          </DataListCell>,
                        ]}
                      />
                    </DataListItemRow>
                  </DataListItem>
                )}
              </DataList>
            )}
            {!repoLoading && !repoError && repoLoadMode === 'pr' && (
              <>
                {creatorPRs.length === 0 ? (
                  <Alert
                    variant="info"
                    title={i18nIntl.formatMessage(
                      literalMessages.noOpenCreatorPullRequestseb5a3
                    )}
                    isInline
                  >
                    <FormattedMessage
                      {...literalMessages.openPullRequestsSubmittedByTheQuickstartsCreator9fcb4}
                    />
                  </Alert>
                ) : (
                  <DataList
                    aria-label={i18nIntl.formatMessage(
                      literalMessages.openCreatorPullRequests3b9bb
                    )}
                    isCompact
                  >
                    {filteredCreatorPRs.map((pr) => (
                      <DataListItem key={pr.number}>
                        <DataListItemRow>
                          <DataListItemCells
                            dataListCells={[
                              <DataListCell key="name">
                                <Button
                                  variant="link"
                                  isInline
                                  onClick={() =>
                                    handleLoadSource({ number: pr.number })
                                  }
                                >
                                  #{pr.number} {pr.title}
                                  {pr.slug ? ` (${pr.slug})` : ''}
                                </Button>
                              </DataListCell>,
                            ]}
                          />
                        </DataListItemRow>
                      </DataListItem>
                    ))}
                    {filteredCreatorPRs.length === 0 && (
                      <DataListItem key="empty">
                        <DataListItemRow>
                          <DataListItemCells
                            dataListCells={[
                              <DataListCell key="empty-msg">
                                <FormattedMessage
                                  {...literalMessages.noMatchingPullRequests1bca8}
                                />
                              </DataListCell>,
                            ]}
                          />
                        </DataListItemRow>
                      </DataListItem>
                    )}
                  </DataList>
                )}
              </>
            )}
          </ModalBody>
          <ModalFooter>
            <Button variant="link" onClick={() => setRepoModalOpen(false)}>
              <FormattedMessage {...literalMessages.cancel77dfd} />
            </Button>
          </ModalFooter>
        </Modal>
      )}
    </PageSection>
  );
};

export default CreatorYAMLView;
