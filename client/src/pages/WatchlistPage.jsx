// The user's saved stays, newest first, with current pricing and a Remove button.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApi } from '../api/client.js';
import ProgramBadge from '../components/ProgramBadge.jsx';
import StayTotal from '../components/StayTotal.jsx';
import { formatDate } from '../components/format.js';

export default function WatchlistPage() {
  const api = useApi();
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.getWatchlist().then((res) => setItems(res.items)).catch((err) => setError(err.message));
  }, [api]);

  async function handleRemove(id) {
    setError('');
    try {
      await api.removeFromWatchlist(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Your watchlist</h1>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      {!items && !error && <p className="text-gray-500">Loading...</p>}

      {items && items.length === 0 && (
        <div className="bg-white border border-gray-200 rounded-xl p-8 text-center">
          <p className="text-gray-700">Your watchlist is empty.</p>
          <Link to="/search" data-testid="empty-search-link" className="mt-2 inline-block font-medium text-indigo-600">
            Search for award nights
          </Link>
        </div>
      )}

      {items && items.length > 0 && (
        <ul data-testid="watchlist" className="space-y-4">
          {items.map((item) => (
            <li key={item.id} data-testid="watchlist-item"
              className="bg-white border border-gray-200 rounded-xl p-5 flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1">
                <h2 data-testid="hotel-name" className="text-lg font-semibold tracking-tight">{item.hotel.name}</h2>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <ProgramBadge hotel={item.hotel} />
                  <span>{item.hotel.city.name}, {item.hotel.city.country}</span>
                </div>
                <p data-testid="stay-dates" className="text-sm text-gray-700">
                  {formatDate(item.check_in)} ({item.check_in}) to {formatDate(item.check_out)} ({item.check_out})
                  {' '}&middot; {item.nights} night{item.nights === 1 ? '' : 's'}
                </p>
                <StayTotal stay={item} />
              </div>
              <button type="button" onClick={() => handleRemove(item.id)} data-testid={`remove-item-${item.id}`}
                className="rounded-md border border-gray-300 px-3 py-1.5 text-sm font-medium hover:bg-gray-100">
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
