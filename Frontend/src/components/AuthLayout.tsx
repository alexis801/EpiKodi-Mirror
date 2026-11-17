import type { FormEvent, ReactNode } from 'react';
import './AuthLayout.css';

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  error: string | null;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  footer: ReactNode;
  children: ReactNode;
}

export function AuthLayout({ title, subtitle, error, onSubmit, footer, children }: AuthLayoutProps) {
  return (
    <main className="auth-page">
      <form className="card auth-card" onSubmit={onSubmit}>
        <header className="auth-header">
          <h1>{title}</h1>
          <p className="auth-subtitle">{subtitle}</p>
        </header>
        {children}
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <footer className="auth-footer">{footer}</footer>
      </form>
    </main>
  );
}
