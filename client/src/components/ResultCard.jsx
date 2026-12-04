// One hotel in the search results: name, chain, brand, nightly cells, total, Save.
import ProgramBadge from './ProgramBadge.jsx';
import StayTotal from './StayTotal.jsx';
import { formatDate, formatPoints } from './format.js';

export default function ResultCard({ result, onSave, saving }) {
  const { hotel, nightly } = result;
  const saved = result.saved_watchlist_id != null;

  return (
    <li data-testid="result-card" className="bg-white border border-gray-200 rounded-xl p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 data-testid="hotel-name" className="text-lg font-semibold tracking-tight">{hotel.name}</h3>
          <div className="mt-1 flex items-center gap-2 text-sm text-gray-600">
            <ProgramBadge hotel={hotel} />
            <span data-testid="hotel-brand">{hotel.brand}</span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onSave(hotel)}
          disabled={saved || saving}
          data-testid={`save-hotel-${hotel.id}`}
          className="rounded-md bg-indigo-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:bg-gray-200 disabled:text-gray-600"
        >
          {saved ? 'Saved' : 'Save'}
        </button>
      </div>

      <ul className="mt-4 grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
        {nightly.map((night) => (
          <li
            key={night.date}
            data-testid="night-cell"
            className={`rounded-md border px-2 py-2 text-center text-sm ${
              night.points == null ? 'border-gray-200 bg-gray-50 text-gray-400' : 'border-indigo-100 bg-indigo-50/50'
            }`}
          >
            <div className="text-xs text-gray-500">{formatDate(night.date)}</div>
            <div className="font-medium">
              {night.points == null ? 'Not available' : formatPoints(night.points)}
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-4">
        <StayTotal stay={result} />
      </div>
    </li>
  );
}
