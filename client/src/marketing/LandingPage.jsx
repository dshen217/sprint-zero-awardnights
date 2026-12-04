// Public marketing page at "/". Signed-in users are sent straight to /search (see App.jsx).
import { Link } from 'react-router-dom';

const FEATURES = [
  { icon: '☷', title: 'Four chains, one search',
    text: 'Search a city once and see World of Hyatt, Marriott Bonvoy, Hilton Honors and IHG One Rewards side by side.' },
  { icon: '☰', title: 'Points for every night',
    text: 'Each hotel shows the award price night by night, plus the stay total when every night is bookable.' },
  { icon: '★', title: 'A watchlist that remembers',
    text: 'Save a hotel with your dates and come back later. Prices are refreshed every time you look.' },
];

const STEPS = [
  'Pick a city, your check-in and check-out dates, and optionally a single chain.',
  'Compare the points-per-night price for every hotel, cheapest full stays first.',
  'Save the stays you like to your watchlist and review or remove them any time.',
];

const LOGOS = ['Northwind', 'Acme', 'Globex', 'Initech', 'Hooli'];

const MOCK_ROWS = [
  { name: 'Park Hyatt Tokyo', chain: 'World of Hyatt', nights: ['30,000', '30,000', '25,000'] },
  { name: 'Conrad Tokyo', chain: 'Hilton Honors', nights: ['95,000', null, '110,000'] },
  { name: 'The Ritz-Carlton Tokyo', chain: 'Marriott Bonvoy', nights: ['85,000', '92,000', '85,000'] },
];

const ctaClass =
  'inline-block rounded-lg bg-gradient-to-b from-indigo-500 to-indigo-700 px-6 py-3 font-medium text-white shadow-sm hover:from-indigo-600 hover:to-indigo-800';

function Wordmark() {
  return <span className="text-lg font-semibold tracking-tight">Award<span className="text-indigo-600">Nights</span></span>;
}

function HeroMockup() {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-xl shadow-gray-200/60 text-left">
      <div className="mb-4 flex gap-2 text-xs">
        {['Tokyo', 'Dec 14 - Dec 17', 'All chains'].map((v) => (
          <span key={v} className="rounded-md border border-gray-200 bg-gray-50 px-3 py-1.5 text-gray-700">{v}</span>
        ))}
        <span className="ml-auto rounded-md bg-indigo-600 px-3 py-1.5 text-white">Search</span>
      </div>
      <div className="space-y-3">
        {MOCK_ROWS.map((row) => (
          <div key={row.name} className="rounded-lg border border-gray-100 p-3">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium">{row.name}</span>
              <span className="text-xs text-gray-500">{row.chain}</span>
            </div>
            <div className="mt-2 grid grid-cols-3 gap-2 text-xs">
              {row.nights.map((p, i) => (
                <span key={i} className={`rounded px-2 py-1 text-center ${p ? 'bg-indigo-50 text-indigo-900' : 'bg-gray-50 text-gray-400'}`}>
                  {p ? `${p} pts` : 'Not available'}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function LandingPage() {
  return (
    <div className="bg-white text-[#0a0a0a]">
      <header className="border-b border-gray-100">
        <nav className="mx-auto flex max-w-[1200px] items-center gap-6 px-6 h-16">
          <Wordmark />
          <a href="#features" className="ml-auto hidden sm:inline text-sm text-gray-600 hover:text-gray-900">Features</a>
          <a href="#pricing" className="hidden sm:inline text-sm text-gray-600 hover:text-gray-900">Pricing</a>
          <Link to="/login" data-testid="nav-login" className="ml-auto sm:ml-0 text-sm text-gray-600 hover:text-gray-900">Log in</Link>
          <Link to="/signup" data-testid="nav-signup" className="rounded-md bg-[#0a0a0a] px-4 py-2 text-sm font-medium text-white hover:bg-gray-800">
            Get started
          </Link>
        </nav>
      </header>

      <section className="py-24">
        <div className="mx-auto grid max-w-[1200px] items-center gap-12 px-6 lg:grid-cols-2">
          <div>
            <h1 className="text-5xl md:text-6xl font-semibold leading-[1.05] tracking-tight">
              Find award nights across four hotel chains in one search.
            </h1>
            <p className="mt-6 text-lg leading-relaxed text-gray-600">
              See the points price for every hotel on every night at Hyatt, Marriott, Hilton and IHG, then save the stays worth booking.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-6">
              <Link to="/signup" data-testid="hero-cta-signup" className={ctaClass}>Get started — it's free</Link>
              <Link to="/login" data-testid="hero-login" className="font-medium text-gray-700 hover:text-gray-900">Log in &rarr;</Link>
            </div>
          </div>
          <HeroMockup />
        </div>
      </section>

      <section id="features" className="py-24 bg-gray-50">
        <div className="mx-auto max-w-[1200px] px-6">
          <h2 className="text-3xl font-semibold tracking-tight">Built for points people</h2>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {FEATURES.map((f) => (
              <div key={f.title} className="rounded-xl border border-gray-200 bg-white p-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-xl text-indigo-600">{f.icon}</div>
                <h3 className="mt-4 font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-gray-600">{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="pricing" className="py-24">
        <div className="mx-auto max-w-[1200px] px-6">
          <h2 className="text-3xl font-semibold tracking-tight">How it works</h2>
          <p className="mt-2 text-gray-600">Free while in beta. No card needed.</p>
          <ol className="mt-12 grid gap-8 md:grid-cols-3">
            {STEPS.map((step, i) => (
              <li key={i}>
                <span className="text-sm font-semibold text-indigo-600">0{i + 1}</span>
                <p className="mt-2 leading-relaxed text-gray-800">{step}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="py-16 border-y border-gray-100">
        <div className="mx-auto max-w-[1200px] px-6 text-center">
          <p className="text-sm text-gray-500">Trusted by travellers at</p>
          <div className="mt-6 flex flex-wrap justify-center gap-x-12 gap-y-4">
            {LOGOS.map((name) => (
              <span key={name} className="text-2xl font-bold tracking-tight text-gray-300">{name}</span>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24">
        <div className="mx-auto max-w-[1200px] px-6 text-center">
          <h2 className="text-4xl md:text-5xl font-semibold tracking-tight">Ready to ship?</h2>
          <p className="mt-4 text-lg text-gray-600">Stop checking four websites. Start planning your next points stay.</p>
          <Link to="/signup" data-testid="footer-cta-signup" className={`${ctaClass} mt-8 text-lg px-8 py-4`}>Get started</Link>
        </div>
      </section>

      <footer className="border-t border-gray-100 py-16">
        <div className="mx-auto max-w-[1200px] px-6">
          <div className="grid gap-8 sm:grid-cols-4">
            <Wordmark />
            {[
              ['Product', ['Search', 'Watchlist', 'Changelog']],
              ['Company', ['About', 'Blog', 'Contact']],
              ['Resources', ['Help center', 'Privacy', 'Terms']],
            ].map(([title, links]) => (
              <div key={title}>
                <h4 className="text-sm font-semibold">{title}</h4>
                <ul className="mt-3 space-y-2 text-sm text-gray-600">
                  {links.map((l) => <li key={l}><a href="#" className="hover:text-gray-900">{l}</a></li>)}
                </ul>
              </div>
            ))}
          </div>
          <p className="mt-12 text-sm text-gray-500">&copy; {new Date().getFullYear()} AwardNights. Sample data only.</p>
        </div>
      </footer>
    </div>
  );
}
