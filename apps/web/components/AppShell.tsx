import { ReactNode } from 'react';
import { Nav } from './Nav';

type AppShellProps = {
  children: ReactNode;
};

export function AppShell({ children }: AppShellProps) {
  return (
    <main className="app-shell">
      <Nav />
      <div className="page-stack">{children}</div>
    </main>
  );
}
