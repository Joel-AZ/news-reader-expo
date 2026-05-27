import { memo, useCallback } from 'react';
import AnimatedCard from './AnimatedCard';
import CompactNewsCard from './CompactNewsCard';
import type { News } from '@/models/news';

type Props = {
  news: News;
  index: number;
  onOpen: (id: number) => void;
};

const NewsListItem = ({ news, index, onOpen }: Props) => {
  const onPress = useCallback(() => onOpen(news.id), [news.id, onOpen]);
  return (
    <AnimatedCard index={index}>
      <CompactNewsCard news={news} onPress={onPress} />
    </AnimatedCard>
  );
};

export default memo(NewsListItem);
