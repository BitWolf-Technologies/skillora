"use client";
export default function Error({ reset }: { reset: () => void }) {
  return (
    <main className="initial-loading">
      <h1>A little pause in the journey.</h1>
      <p>
        We couldn’t display this page. Your saved progress is still in your
        workspace.
      </p>
      <button className="button button-primary" onClick={reset}>
        Try this page again
      </button>
    </main>
  );
}
