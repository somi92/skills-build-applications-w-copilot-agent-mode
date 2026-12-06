import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type TeamsResponse = {
  teams: { name: string; members?: string[]; memberNames?: string[] }[];
};

type LoadState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'loaded'; data: TeamsResponse };

export default function Teams() {
  const [state, setState] = useState<LoadState>({ status: 'loading' });

  useEffect(() => {
    let active = true;
    void getJson<TeamsResponse>('/api/teams')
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
      title="Teams"
      description="Manage teams and members."
      status={state.status}
      emptyMessage="No teams yet."
      hasData={state.status === 'loaded' && state.data.teams.length > 0}
    >
      {state.status === 'loaded' && (
        <ul className="list-unstyled">
          {state.data.teams.map((team) => (
            <li key={team.name}>
              <strong>{team.name}</strong>
              <span> Members: {team.memberNames?.length ? team.memberNames.join(', ') : team.members?.length ? team.members.join(', ') : 'None'}</span>
            </li>
          ))}
        </ul>
      )}
    </CapabilityCard>
  );
}
