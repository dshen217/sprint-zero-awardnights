// Core loop: pick a city and dates, see nightly points across four chains, save to watchlist.
import { useEffect, useState } from 'react';
import { useApi } from '../api/client.js';
import SearchForm from '../components/SearchForm.jsx';
import ResultCard from '../components/ResultCard.jsx';

export default function SearchPage() {
  const api = useApi();
  const [cities, setCities] = useState([]);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [searching, setSearching] = useState(false);
  const [savingId, setSavingId] = useState(null);

  useEffect(() => {
    api.getCities().then((res) => setCities(res.cities)).catch((err) => setError(err.message));
  }, [api]);

  async function handleSearch(params) {
    // params is null when client-side validation failed: clear old results.
    setData(null);
    setError('');
    if (!params) return;
    setSearching(true);
    try {
      setData(await api.search(params));
    } catch (err) {
      setError(err.message);
    } finally {
      setSearching(false);
    }
  }

  async function handleSave(hotel) {
    setSavingId(hotel.id);
    try {
      const item = await api.addToWatchlist({
        hotel_id: hotel.id, check_in: data.check_in, check_out: data.check_out,
      });
      setData((prev) => ({
        ...prev,
        results: prev.results.map((r) =>
          r.hotel.id === hotel.id ? { ...r, saved_watchlist_id: item.id } : r
        ),
      }));
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Search award nights</h1>
        <p data-testid="sample-data-note" className="mt-1 text-sm text-gray-500">
          Availability shown here is sample data for demo purposes, not live from the hotel chains.
        </p>
      </div>

      <SearchForm cities={cities} onSearch={handleSearch} searching={searching} />

      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      {searching && <p className="text-gray-500">Searching...</p>}

      {data && (
        <section>
          <h2 className="mb-3 text-sm text-gray-600">
            {data.results.length} hotels in {data.city.name} for {data.nights} night{data.nights === 1 ? '' : 's'}
          </h2>
          <ul data-testid="results" className="space-y-4">
            {data.results.map((result) => (
              <ResultCard key={result.hotel.id} result={result} onSave={handleSave}
                saving={savingId === result.hotel.id} />
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
