import { ListSkeleton } from '@/components/common';

/** Suspense boundary for every page while its request-time data (locale, session) streams in. */
const RootLoading = () => <ListSkeleton rows={3} />;

export default RootLoading;
