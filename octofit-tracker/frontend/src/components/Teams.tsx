import { CapabilityCard } from './CapabilityCard.js';

type TeamsResponse = {
  teams: { name: string; members?: string[] }[];
};

export default function Teams() {
  return (
    <CapabilityCard<TeamsResponse>
      title="Teams"
      description="Manage teams and members."
      endpoint="/api/teams"
      emptyMessage="No teams yet."
      isEmpty={({ teams }) => teams.length === 0}
      renderData={({ teams }) => (
        <ul className="list-unstyled">
          {teams.map((team) => (
            <li key={team.name}>
              <strong>{team.name}</strong>
              <span> Members: {team.members?.length ? team.members.join(', ') : 'None'}</span>
            </li>
          ))}
        </ul>
      )}
    />
  );
}
