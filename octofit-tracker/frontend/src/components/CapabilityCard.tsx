import type { ReactNode } from 'react';

type Props = {
  title: string;
  description: string;
  status: 'loading' | 'error' | 'loaded';
  emptyMessage: string;
  hasData: boolean;
  children: ReactNode;
};

export function CapabilityCard({ title, description, status, emptyMessage, hasData, children }: Props) {
  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">{title}</h2>
        <p>{description}</p>
        {status === 'loading' && <p role="status">Loading {title.toLowerCase()}...</p>}
        {status === 'error' && <p role="alert">Unable to load {title.toLowerCase()}.</p>}
        {status === 'loaded' && (hasData ? children : <p>{emptyMessage}</p>)}
      </div>
    </section>
  );
}
