import { useCallback, useEffect, useId, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { SearchIcon } from 'tdesign-icons-react';
import { SearchDropdown } from './SearchDropdown';
import { useGlobalSearch } from './useGlobalSearch';
import type { SearchItem } from './types';

export interface SearchBoxProps {
  userId: string;
  placeholder?: string;
}

export function SearchBox({
  userId,
  placeholder = '搜索企业、联系人、合同、活动、知识库文档、页面',
}: SearchBoxProps) {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const listId = useId();

  const onOpenItem = useCallback(
    (item: SearchItem) => {
      navigate(item.url);
    },
    [navigate],
  );

  const onSeeAll = useCallback(
    (keyword: string) => {
      navigate(`/search?q=${encodeURIComponent(keyword)}`);
    },
    [navigate],
  );

  const search = useGlobalSearch({ userId, onOpenItem, onSeeAll });
  const panelOpen = search.open;

  // 「/」快捷键：焦点不在输入控件时把焦点交给全局搜索框
  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (event.key !== '/' || event.defaultPrevented) return;
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable) return;
      event.preventDefault();
      inputRef.current?.focus();
      inputRef.current?.select();
      search.setOpen(true);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [search]);

  // 点击面板外部关闭
  useEffect(() => {
    if (!search.open) return;
    const handler = (event: MouseEvent) => {
      const node = containerRef.current;
      if (node && event.target instanceof Node && !node.contains(event.target)) search.close();
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [search]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      search.close();
      return;
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      search.setOpen(true);
      search.moveActive(1);
      return;
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      search.setOpen(true);
      search.moveActive(-1);
      return;
    }
    if (event.key === 'Enter') {
      event.preventDefault();
      const item = search.activeIndex >= 0 ? search.flatItems[search.activeIndex] : undefined;
      if (item) search.select(item);
      else search.seeAll();
    }
  };

  return (
    <div className="ch-search" ref={containerRef}>
      <div className={`ch-search__box${panelOpen ? ' is-open' : ''}`}>
        <SearchIcon className="ch-search__icon" />
        <input
          ref={inputRef}
          id="global-search-input"
          data-testid="global-search-input"
          className="ch-search__input"
          type="text"
          role="combobox"
          aria-expanded={panelOpen}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={
            search.activeIndex >= 0 ? `ch-search-option-${search.activeIndex}` : undefined
          }
          aria-label="全局搜索"
          placeholder={placeholder}
          value={search.query}
          autoComplete="off"
          spellCheck={false}
          onChange={(event) => {
            search.setQuery(event.target.value);
            search.setOpen(true);
          }}
          onFocus={() => search.setOpen(true)}
          onKeyDown={handleKeyDown}
        />
        {search.query ? (
          <button
            type="button"
            className="ch-search__clear"
            aria-label="清空搜索"
            onClick={() => {
              search.setQuery('');
              inputRef.current?.focus();
            }}
          >
            ×
          </button>
        ) : (
          <kbd className="ch-search__slash">/</kbd>
        )}
      </div>

      {panelOpen ? (
        <div id={listId}>
          <SearchDropdown
            query={search.query}
            status={search.status}
            groups={search.groups}
            activeIndex={search.activeIndex}
            recents={search.recents}
            minChars={search.minChars}
            onSelect={(item) => search.select(item)}
            onHoverIndex={(index) => search.setActiveIndex(index)}
            onSeeAll={search.seeAll}
            onRetry={search.retry}
            onRemoveRecent={search.removeRecentItem}
            onClearRecents={search.clearRecents}
          />
        </div>
      ) : null}
    </div>
  );
}
