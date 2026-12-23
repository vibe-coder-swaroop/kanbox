import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Virtuoso, type VirtuosoHandle } from 'react-virtuoso';
import { WarningCircleIcon } from '@phosphor-icons/react/dist/ssr';
import RawLogText from '@/shared/components/RawLogText';
import type { PatchType } from 'shared/types';

export type LogEntry = Extract<
  PatchType,
  { type: 'STDOUT' } | { type: 'STDERR' }
>;

export interface VirtualizedProcessLogsProps {
  logs: LogEntry[];
  error: string | null;
  searchQuery: string;
  matchIndices: number[];
  currentMatchIndex: number;
}

interface SearchContext {
  searchQuery: string;
  matchIndices: number[];
  currentMatchIndex: number;
}

// Appends this large get an explicit jump to the last line, because
// followOutput alone can stop short while Virtuoso measures the new rows.
const LARGE_BURST = 10;

const computeItemKey = (index: number) => `log-${index}`;

const itemContent = (
  index: number,
  entry: LogEntry,
  context: SearchContext
) => {
  const isMatch = context.matchIndices.includes(index);
  const isCurrentMatch =
    context.matchIndices[context.currentMatchIndex] === index;

  return (
    <RawLogText
      content={entry.content}
      channel={entry.type === 'STDERR' ? 'stderr' : 'stdout'}
      className="text-sm px-4 py-1"
      linkifyUrls
      searchQuery={isMatch ? context.searchQuery : undefined}
      isCurrentMatch={isCurrentMatch}
    />
  );
};

export function VirtualizedProcessLogs({
  logs,
  error,
  searchQuery,
  matchIndices,
  currentMatchIndex,
}: VirtualizedProcessLogsProps) {
  const { t } = useTranslation('tasks');
  const [items, setItems] = useState<LogEntry[]>([]);
  const [atBottom, setAtBottom] = useState(true);
  const virtuosoRef = useRef<VirtuosoHandle>(null);
  const prevLengthRef = useRef(0);
  const prevCurrentMatchRef = useRef<number | undefined>(undefined);

  // Batch rapid log updates into at most one render every 100ms.
  useEffect(() => {
    const timeoutId = setTimeout(() => setItems(logs), 100);
    return () => clearTimeout(timeoutId);
  }, [logs]);

  // While the user is at the bottom, stay on the last line after big bursts.
  useEffect(() => {
    const grewBy = items.length - prevLengthRef.current;
    prevLengthRef.current = items.length;
    if (grewBy >= LARGE_BURST && atBottom) {
      const lastIndex = items.length - 1;
      requestAnimationFrame(() => {
        virtuosoRef.current?.scrollToIndex({ index: lastIndex, align: 'end' });
      });
    }
  }, [items.length, atBottom]);

  // Scroll to current match when it changes
  useEffect(() => {
    if (
      matchIndices.length > 0 &&
      currentMatchIndex >= 0 &&
      currentMatchIndex !== prevCurrentMatchRef.current
    ) {
      const logIndex = matchIndices[currentMatchIndex];
      virtuosoRef.current?.scrollToIndex({
        index: logIndex,
        align: 'center',
        behavior: 'smooth',
      });
      prevCurrentMatchRef.current = currentMatchIndex;
    }
  }, [currentMatchIndex, matchIndices]);

  if (logs.length === 0 && !error) {
    return (
      <div className="h-full flex items-center justify-center">
        <p className="text-center text-muted-foreground text-sm">
          {t('processes.noLogsAvailable')}
        </p>
      </div>
    );
  }

  if (error && logs.length === 0) {
    return (
      <div className="h-full flex items-center justify-center">
        <p className="text-center text-destructive text-sm">
          <WarningCircleIcon className="size-icon-base inline mr-2" />
          {error}
        </p>
      </div>
    );
  }

  const context: SearchContext = {
    searchQuery,
    matchIndices,
    currentMatchIndex,
  };

  return (
    <div className="h-full overflow-hidden">
      {items.length > 0 && (
        <Virtuoso<LogEntry, SearchContext>
          ref={virtuosoRef}
          className="h-full"
          data={items}
          context={context}
          computeItemKey={computeItemKey}
          itemContent={itemContent}
          initialTopMostItemIndex={{ index: 'LAST', align: 'end' }}
          // Follow new output only while the user is at the bottom.
          atBottomStateChange={setAtBottom}
          followOutput={atBottom ? 'auto' : false}
          increaseViewportBy={{ top: 0, bottom: 600 }}
        />
      )}
    </div>
  );
}
