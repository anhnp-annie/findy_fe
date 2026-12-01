import { notFound } from 'next/navigation';

/** Never renders content, so there is nothing to validate for instant navigation. */
export const instant = false;

/** Catch-all so unknown URLs under a locale render `[locale]/not-found.tsx` inside the layout. */
const CatchAllNotFound = () => notFound();

export default CatchAllNotFound;
