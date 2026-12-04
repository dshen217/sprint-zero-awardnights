// City, Chain, Check-in, Check-out and Search. Validates dates before searching.
import { useState } from 'react';
import { addDays, isoDaysFromToday, nightsBetween } from './format.js';

const CHAINS = [
  { value: '', label: 'All chains' },
  { value: 'hyatt', label: 'World of Hyatt' },
  { value: 'marriott', label: 'Marriott Bonvoy' },
  { value: 'hilton', label: 'Hilton Honors' },
  { value: 'ihg', label: 'IHG One Rewards' },
];

const fieldClass =
  'w-full rounded-md border border-gray-300 bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500';

export function validateDates(checkIn, checkOut) {
  if (!checkIn || !checkOut) return 'Choose a check-in and check-out date.';
  const nights = nightsBetween(checkIn, checkOut);
  if (nights <= 0) return 'Check-out must be after check-in.';
  if (nights > 14) return 'Stays are limited to 14 nights.';
  return '';
}

export default function SearchForm({ cities, onSearch, searching }) {
  const defaultCheckIn = isoDaysFromToday(14);
  const [city, setCity] = useState('');
  const [program, setProgram] = useState('');
  const [checkIn, setCheckIn] = useState(defaultCheckIn);
  const [checkOut, setCheckOut] = useState(addDays(defaultCheckIn, 3));
  const [error, setError] = useState('');

  // Fall back to the first city until the user picks one.
  const selectedCity = city || cities[0]?.slug || '';

  function handleSubmit(e) {
    e.preventDefault();
    const message = selectedCity ? validateDates(checkIn, checkOut) : 'Choose a city.';
    setError(message);
    onSearch(message ? null : { city: selectedCity, check_in: checkIn, check_out: checkOut, program });
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="bg-white border border-gray-200 rounded-xl p-5">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5 items-end">
        <div>
          <label htmlFor="city" className="block text-sm font-medium mb-1">City</label>
          <select id="city" name="city" data-testid="city-select" value={selectedCity}
            onChange={(e) => setCity(e.target.value)} className={fieldClass}>
            {cities.map((c) => (
              <option key={c.slug} value={c.slug}>{c.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="program" className="block text-sm font-medium mb-1">Chain</label>
          <select id="program" name="program" data-testid="chain-select" value={program}
            onChange={(e) => setProgram(e.target.value)} className={fieldClass}>
            {CHAINS.map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="check_in" className="block text-sm font-medium mb-1">Check-in</label>
          <input id="check_in" name="check_in" type="date" data-testid="check-in-input" value={checkIn}
            onChange={(e) => setCheckIn(e.target.value)} className={fieldClass} />
        </div>
        <div>
          <label htmlFor="check_out" className="block text-sm font-medium mb-1">Check-out</label>
          <input id="check_out" name="check_out" type="date" data-testid="check-out-input" value={checkOut}
            onChange={(e) => setCheckOut(e.target.value)} className={fieldClass} />
        </div>
        <button type="submit" data-testid="search-button" disabled={searching}
          className="rounded-md bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700 disabled:opacity-60">
          Search
        </button>
      </div>
      {error && <p role="alert" data-testid="search-error" className="mt-3 text-sm text-red-600">{error}</p>}
    </form>
  );
}
