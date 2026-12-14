import { Card } from 'tdesign-react';

export interface SectionPageProps {
  title: string;
  description?: string;
}

export function SectionPage({ title, description }: SectionPageProps) {
  return (
    <div className="ch-page">
      <h1 className="ch-page__title">{title}</h1>
      <Card bordered className="ch-card">
        <p>{description ?? '该模块由其它工单实现，本单只提供顶栏搜索与搜索结果页；点击搜索框可直接跳到本页面。'}</p>
      </Card>
    </div>
  );
}
