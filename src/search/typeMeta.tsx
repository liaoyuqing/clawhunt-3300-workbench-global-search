import type { ComponentType } from 'react';
import {
  AppIcon,
  BookOpenIcon,
  BuildingIcon,
  CalendarEventIcon,
  FileSafetyIcon,
  UserIcon,
} from 'tdesign-icons-react';
import { SEARCH_TYPES, type SearchType } from './types';

export interface TypeMeta {
  type: SearchType;
  label: string;
  labelKey: string;
  Icon: ComponentType<{ className?: string; size?: string | number }>;
}

export const TYPE_META: Record<SearchType, TypeMeta> = {
  company: { type: 'company', label: '企业', labelKey: 'search.type.company', Icon: BuildingIcon },
  contact: { type: 'contact', label: '联系人', labelKey: 'search.type.contact', Icon: UserIcon },
  contract: { type: 'contract', label: '合同', labelKey: 'search.type.contract', Icon: FileSafetyIcon },
  event: { type: 'event', label: '活动', labelKey: 'search.type.event', Icon: CalendarEventIcon },
  doc: { type: 'doc', label: '知识库文档', labelKey: 'search.type.doc', Icon: BookOpenIcon },
  page: { type: 'page', label: '页面', labelKey: 'search.type.page', Icon: AppIcon },
};

export const TYPE_ORDER = SEARCH_TYPES;
