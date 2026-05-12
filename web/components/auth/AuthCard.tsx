import { ReactNode } from 'react';

interface AuthCardProps {
  subtitle: string;
  footer: ReactNode;
  children: ReactNode;
}

export default function AuthCard({ subtitle, footer, children }: AuthCardProps) {
  return (
    <div className="min-h-screen bg-bg flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-semibold text-primary">TeamBoard</h1>
          <p className="text-muted text-sm mt-1">{subtitle}</p>
        </div>
        <div className="bg-card border border-border rounded-lg p-6">
          {children}
        </div>
        <p className="text-center text-sm text-muted mt-4">{footer}</p>
      </div>
    </div>
  );
}
