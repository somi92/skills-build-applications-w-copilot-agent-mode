import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type LeaderboardResponse = {
  leaderboard: { teamName: string; totalPoints: number; rank: number }[];
};

type LoadState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'loaded'; data: LeaderboardResponse };

export default function Leaderboard() {
  const [state, setState] = useState<LoadState>({ status: 'loading' });

  useEffect(() => {
    let active = true;
    void getJson<LeaderboardResponse>('/api/leaderboard')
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
      title="Leaderboard"
      description="Compare team point totals."
      status={state.status}
      emptyMessage="No leaderboard rankings yet."
      hasData={state.status === 'loaded' && state.data.leaderboard.length > 0}
    >
      {state.status === 'loaded' && (
        <ol className="list-group list-group-numbered">
          {state.data.leaderboard.map((entry) => (
            <li className="list-group-item" key={entry.teamName}>
              {entry.teamName}: {entry.totalPoints} points (rank {entry.rank})
            </li>
          ))}
        </ol>
      )}
    </CapabilityCard>
  );
}
