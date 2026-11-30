import { literalMessages } from '../../../Messages';
import { FormattedMessage, useIntl } from 'react-intl';
import React, { useMemo, useState } from 'react';
import { DiffLine, collapseContext, diffLines } from './lineDiff';

const MARKERS = { context: ' ', add: '+', del: '-' } as const;
const LABELS = { context: '', add: 'Added', del: 'Removed' } as const;

const Line: React.FC<{ line: DiffLine }> = ({ line }) => (
  <div role="row" className={`lr-c-unified-diff__line pf-m-${line.type}`}>
    <span role="cell" className="lr-c-unified-diff__number">
      {line.number}
    </span>
    <span role="cell" className="lr-c-unified-diff__marker">
      <span aria-hidden="true">{MARKERS[line.type]}</span>
      {line.type !== 'context' && (
        <span className="pf-v6-screen-reader">{LABELS[line.type]}</span>
      )}
    </span>
    <span role="cell" className="lr-c-unified-diff__code">
      {line.text || ' '}
    </span>
  </div>
);

/**
 * A GitHub-style unified diff: one line-number column, a +/- marker, and
 * wrapped code, so a long line is one numbered row however it wraps. Each
 * row is its own fixed-column grid rather than a table row, so the columns
 * cannot be resized by whatever row happens to come first.
 * Unchanged stretches away from any change are folded and can be expanded.
 */
const UnifiedDiff: React.FC<{ before: string; after: string }> = ({
  before,
  after,
}) => {
  const i18nIntl = useIntl();
  const rows = useMemo(
    () => collapseContext(diffLines(before, after)),
    [before, after]
  );
  const [expanded, setExpanded] = useState<Set<number>>(new Set());
  const unchanged = rows.every(
    (row) => row.kind === 'gap' || row.line.type === 'context'
  );

  return (
    <div className="lr-c-unified-diff">
      {unchanged && (
        <p className="lr-c-unified-diff__empty">
          <FormattedMessage {...literalMessages.noLineChangese52e3} />
        </p>
      )}
      <div
        role="table"
        aria-label={i18nIntl.formatMessage(literalMessages.lineChanges66f42)}
      >
        <div role="rowgroup">
          {rows.map((row) => {
            if (row.kind === 'line') {
              return (
                <Line
                  key={`${row.line.type}-${row.line.number}`}
                  line={row.line}
                />
              );
            }
            if (expanded.has(row.id)) {
              return row.lines.map((line) => (
                <Line key={`context-${line.number}`} line={line} />
              ));
            }
            return (
              <div
                key={`gap-${row.id}`}
                role="row"
                className="lr-c-unified-diff__gap"
              >
                <span role="cell">
                  <button
                    type="button"
                    onClick={() =>
                      setExpanded((prev) => new Set(prev).add(row.id))
                    }
                  >
                    <FormattedMessage
                      {...literalMessages.showUnchangedLines2dd42}
                      values={{
                        value1: row.lines.length,
                        value2: row.lines[0].number,
                        value3: row.lines[row.lines.length - 1].number,
                      }}
                    />
                  </button>
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default UnifiedDiff;
