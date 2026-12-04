import { formatPoints } from './format.js';

// "Total: N pts" when every night is bookable, otherwise the partial note.
export default function StayTotal({ stay }) {
  if (stay.fully_available) {
    return (
      <p data-testid="stay-total" className="font-semibold text-gray-900">
        Total: {formatPoints(stay.total_points)}
      </p>
    );
  }
  const nights = stay.nights ?? stay.nightly.length;
  return (
    <p data-testid="stay-total" className="text-sm font-medium text-amber-700">
      Not bookable for full stay ({stay.available_nights} of {nights} nights available)
    </p>
  );
}
