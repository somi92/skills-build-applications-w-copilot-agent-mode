import { CapabilityCard } from './CapabilityCard.js';

type WorkoutsResponse = {
  suggestions: { title: string; focus?: string; reason?: string }[];
};

export default function Workouts() {
  return (
    <CapabilityCard<WorkoutsResponse>
      title="Workout suggestions"
      description="Recommend workouts from activity patterns."
      endpoint={`/api/workouts/suggestions/${encodeURIComponent('mona@example.com')}`}
      emptyMessage="No workout suggestions yet."
      isEmpty={({ suggestions }) => suggestions.length === 0}
      renderData={({ suggestions }) => (
        <ul className="list-unstyled">
          {suggestions.map((suggestion) => (
            <li key={suggestion.title}>
              <strong>{suggestion.title}</strong>
              {suggestion.focus && <span> - Focus: {suggestion.focus}</span>}
              {suggestion.reason && <p>{suggestion.reason}</p>}
            </li>
          ))}
        </ul>
      )}
    />
  );
}
