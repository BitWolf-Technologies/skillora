import { SkilloraApp } from "@/components/app";
import { Suspense } from "react";
export default function Page() {
  return (
    <Suspense
      fallback={
        <main className="initial-loading">Opening your learning space…</main>
      }
    >
      <SkilloraApp />
    </Suspense>
  );
}
