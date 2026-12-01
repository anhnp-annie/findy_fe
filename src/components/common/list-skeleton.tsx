import { Skeleton } from '@/components/ui';
import { cn } from '@/lib/utils';

interface IListSkeletonProps {
  rows?: number;
  itemClassName?: string;
}

const DEFAULT_ROWS = 5;

/** Placeholder for any list while its data streams in. Match `rows`/`itemClassName` to the real list. */
export const ListSkeleton = ({ rows = DEFAULT_ROWS, itemClassName }: IListSkeletonProps) => (
  <ul aria-busy="true" className="flex flex-col gap-2">
    {Array.from({ length: rows }, (_, index) => (
      <li key={index}>
        <Skeleton className={cn('h-20 w-full', itemClassName)} />
      </li>
    ))}
  </ul>
);
