'use client';

/** Last-resort boundary when the root layout itself fails; must render its own <html>. */
const GlobalError = ({ reset }: { reset: () => void }) => (
  <html lang="en">
    <body>
      <h2>Something went wrong</h2>
      <button onClick={reset} type="button">
        Try again
      </button>
    </body>
  </html>
);

export default GlobalError;
