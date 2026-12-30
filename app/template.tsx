import { ViewTransition, type ReactNode } from "react";

/** Templates remount on navigation, which is what triggers enter and exit. */
export default function Template({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="page" exit="page" default="none">
      <div>{children}</div>
    </ViewTransition>
  );
}
