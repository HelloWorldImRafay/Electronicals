import { ViewTransition, type ReactNode } from 'react';

export default function Template({ children }: { children: ReactNode }) {
  return <ViewTransition enter="route-in" exit="route-out"><div>{children}</div></ViewTransition>;
}
