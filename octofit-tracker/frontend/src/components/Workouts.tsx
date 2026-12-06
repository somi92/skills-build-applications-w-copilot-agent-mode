import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type WorkoutsResponse = {
  suggestions: { title: string; focus?: string; reason?: string }[];
};

type LoadState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'loaded'; data: WorkoutsResponse };

export default function Workouts() {
  const [state, setState] = useState<LoadState>({ status: 'loading' });

  useEffect(() => {
    let active = true;
    const endpoint = `/api/workouts/suggestions/${encodeURIComponent('mona@example.com')}`;
    void getJson<WorkoutsResponse>(endpoint)
      .then((data) => {
        if (active) setState({ status: 'loaded', data });
      })
      .catch(() => {
        if (active) setState({ status: 'error' });
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <CapabilityCard
      title="Workout suggestions"
      description="Recommend workouts from activity patterns."
      status={state.status}
      emptyMessage="No workout suggestions yet."
      hasData={state.status === 'loaded' && state.data.suggestions.length > 0}
    >
      {state.status === 'loaded' && (
        <ul className="list-unstyled">
          {state.data.suggestions.map((suggestion) => (
            <li key={suggestion.title}>
              <strong>{suggestion.title}</strong>
              {suggestion.focus && <span> - Focus: {suggestion.focus}</span>}
              {suggestion.reason && <p>{suggestion.reason}</p>}
            </li>
          ))}
        </ul>
      )}
    </CapabilityCard>
  );
}
