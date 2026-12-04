// Shared email + password form used by the login and signup pages.
import { useState } from 'react';
import { Link } from 'react-router-dom';

export default function AuthForm({ title, submitLabel, submitTestId, onSubmit, footer }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await onSubmit(email, password);
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <form onSubmit={handleSubmit} className="w-full max-w-sm bg-white border border-gray-200 rounded-xl p-8 shadow-sm">
        <Link to="/" className="text-lg font-semibold tracking-tight">
          Award<span className="text-indigo-600">Nights</span>
        </Link>
        <h1 className="mt-4 mb-6 text-2xl font-semibold tracking-tight">{title}</h1>

        <label htmlFor="email" className="block text-sm font-medium mb-1">Email</label>
        <input
          id="email" name="email" type="email" required autoComplete="email"
          data-testid="email-input" value={email} onChange={(e) => setEmail(e.target.value)}
          className="w-full mb-4 rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />

        <label htmlFor="password" className="block text-sm font-medium mb-1">Password</label>
        <input
          id="password" name="password" type="password" required
          data-testid="password-input" value={password} onChange={(e) => setPassword(e.target.value)}
          className="w-full mb-4 rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />

        {error && <p role="alert" className="mb-4 text-sm text-red-600">{error}</p>}

        <button
          type="submit" data-testid={submitTestId} disabled={submitting}
          className="w-full rounded-md bg-indigo-600 py-2 font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          {submitLabel}
        </button>

        <p className="mt-6 text-sm text-gray-600 text-center">{footer}</p>
      </form>
    </div>
  );
}
