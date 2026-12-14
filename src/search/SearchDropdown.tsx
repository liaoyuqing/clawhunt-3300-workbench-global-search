import { Button, Empty, Loading } from 'tdesign-react';
import { CloseCircleIcon, ErrorCircleIcon, SearchIcon } from 'tdesign-icons-react';
import { Highlight } from './Highlight';
import type { SearchStatus } from './useGlobalSearch';
import { TYPE_META } from './typeMeta';
import type { HighlightRange, SearchGroup, SearchItem } from './types';

export interface SearchDropdownProps {
  query: string;
  status: SearchStatus;
  groups: SearchGroup[];
  activeIndex: number;
  recents: string[];
  minChars: number;
  onSelect: (item: SearchItem, index: number) => void;
  onHoverIndex: (index: number) => void;
  onSeeAll: () => void;
  onRetry: () => void;
  onRemoveRecent: (keyword: string) => void;
  onClearRecents: () => void;
}

const GROUP_LIMIT = 5;

function titleRanges(item: SearchItem): HighlightRange[] {
  return item.highlights.filter((range) => (range.field ?? 'title') === 'title');
}

function subtitleRanges(item: SearchItem): HighlightRange[] {
  return item.highlights.filter((range) => range.field === 'subtitle');
}

export function SearchDropdown(props: SearchDropdownProps) {
  const {
    query,
    status,
    groups,
    activeIndex,
    recents,
    minChars,
    onSelect,
    onHoverIndex,
    onSeeAll,
    onRetry,
    onRemoveRecent,
    onClearRecents,
  } = props;

  const keyword = query.trim();
  let cursor = -1;

  const showRecents = keyword.length === 0 && recents.length > 0;

  return (
    <div className="ch-search-panel" role="dialog" aria-label="全局搜索结果">
      {showRecents ? (
        <div className="ch-search-panel__recents" data-testid="search-recents">
          <div className="ch-search-panel__recents-head">
            <span>最近搜索</span>
            <button type="button" className="ch-link" onClick={onClearRecents}>
              清空
            </button>
          </div>
          <ul>
            {recents.map((item) => (
              <li key={item} className="ch-recent-item">
                <button type="button" className="ch-recent-item__text" onClick={() => onRemoveRecent(item)} aria-label={`删除最近搜索 ${item}`}>
                  <CloseCircleIcon />
                </button>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {keyword.length > 0 && keyword.length < minChars ? (
        <div className="ch-search-panel__hint" data-testid="search-hint">
          再输入 {minChars - keyword.length} 个字符开始搜索
        </div>
      ) : null}

      {status === 'loading' ? (
        <div className="ch-search-panel__state" data-testid="search-loading">
          <Loading size="14px" />
          <span>正在搜索「{keyword}」…</span>
        </div>
      ) : null}

      {status === 'error' ? (
        <div className="ch-search-panel__state ch-search-panel__state--error" data-testid="search-error">
          <ErrorCircleIcon />
          <span>搜索请求失败，请稍后重试</span>
          <Button size="small" variant="outline" onClick={onRetry}>
            重试
          </Button>
        </div>
      ) : null}

      {status === 'empty' ? (
        <div className="ch-search-panel__empty" data-testid="search-empty">
          <Empty description={`没有找到与「${keyword}」相关的结果`} />
          <p>试试企业全称、联系人姓名，或更短的关键词。</p>
        </div>
      ) : null}

      {status === 'success'
        ? groups.map((group) => {
            const meta = TYPE_META[group.type];
            const Icon = meta.Icon;
            return (
              <section key={group.type} className="ch-search-group" data-testid={`search-group-${group.type}`}>
                <header className="ch-search-group__head">
                  <Icon className="ch-search-group__icon" />
                  <span>{meta.label}</span>
                  <em>{group.items.length}</em>
                </header>
                <ul>
                  {group.items.slice(0, GROUP_LIMIT).map((item) => {
                    cursor += 1;
                    const index = cursor;
                    const active = index === activeIndex;
                    return (
                      <li key={`${item.type}-${item.id}`}>
                        <button
                          type="button"
                          id={`ch-search-option-${index}`}
                          role="option"
                          aria-selected={active}
                          className={`ch-search-item${active ? ' ch-search-item--active' : ''}`}
                          onMouseEnter={() => onHoverIndex(index)}
                          onMouseDown={(event) => event.preventDefault()}
                          onClick={() => onSelect(item, index)}
                        >
                          <span className="ch-search-item__title">
                            <Highlight text={item.title} ranges={titleRanges(item)} />
                          </span>
                          {item.subtitle ? (
                            <span className="ch-search-item__subtitle">
                              <Highlight text={item.subtitle} ranges={subtitleRanges(item)} />
                            </span>
                          ) : null}
                          <span className="ch-search-item__url">{item.url}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })
        : null}

      {status === 'success' ? (
        <footer className="ch-search-panel__footer">
          <button type="button" className="ch-see-all" onClick={onSeeAll} data-testid="search-see-all">
            <SearchIcon />
            查看全部结果
            <kbd>Enter</kbd>
          </button>
        </footer>
      ) : null}

      {status === 'idle' && !showRecents && keyword.length === 0 ? (
        <div className="ch-search-panel__hint" data-testid="search-idle-hint">
          <SearchIcon />
          <span>输入至少 {minChars} 个字符，搜索企业、联系人、合同、活动、知识库文档与页面</span>
        </div>
      ) : null}
    </div>
  );
}
