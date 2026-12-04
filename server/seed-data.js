// Reference data for the seed: cities and hotels.
// Hyatt hotels have a `category` (fixed award chart). Other programs have a
// `base` nightly price in points that the seed varies night to night.

const CITIES = [
  { slug: 'new-york', name: 'New York', country: 'United States' },
  { slug: 'tokyo', name: 'Tokyo', country: 'Japan' },
  { slug: 'paris', name: 'Paris', country: 'France' },
  { slug: 'london', name: 'London', country: 'United Kingdom' },
  { slug: 'maui', name: 'Maui', country: 'United States' },
  { slug: 'cancun', name: 'Cancun', country: 'Mexico' },
];

// [name, program, brand, category-or-base]
const HOTELS = {
  'new-york': [
    ['Park Hyatt New York', 'hyatt', 'Park Hyatt', 8],
    ['Andaz 5th Avenue', 'hyatt', 'Andaz', 6],
    ['Grand Hyatt New York', 'hyatt', 'Grand Hyatt', 5],
    ['Hyatt Centric Times Square New York', 'hyatt', 'Hyatt Centric', 5],
    ['The Ritz-Carlton New York, Central Park', 'marriott', 'The Ritz-Carlton', 120000],
    ['New York Marriott Marquis', 'marriott', 'Marriott', 70000],
    ['The New York EDITION', 'marriott', 'EDITION', 100000],
    ['W New York - Times Square', 'marriott', 'W Hotels', 75000],
    ['Conrad New York Downtown', 'hilton', 'Conrad', 90000],
    ['New York Hilton Midtown', 'hilton', 'Hilton', 80000],
    ['Hilton Garden Inn New York Times Square Central', 'hilton', 'Hilton Garden Inn', 60000],
    ['InterContinental New York Barclay', 'ihg', 'InterContinental', 75000],
    ['Kimpton Hotel Eventi', 'ihg', 'Kimpton', 65000],
    ['Holiday Inn Manhattan Financial District', 'ihg', 'Holiday Inn', 40000],
  ],
  tokyo: [
    ['Park Hyatt Tokyo', 'hyatt', 'Park Hyatt', 8],
    ['Andaz Tokyo', 'hyatt', 'Andaz', 6],
    ['Hyatt Regency Tokyo', 'hyatt', 'Hyatt Regency', 4],
    ['The Ritz-Carlton Tokyo', 'marriott', 'The Ritz-Carlton', 110000],
    ['Tokyo Marriott Hotel', 'marriott', 'Marriott', 45000],
    ['The Tokyo EDITION, Toranomon', 'marriott', 'EDITION', 95000],
    ['Conrad Tokyo', 'hilton', 'Conrad', 95000],
    ['Hilton Tokyo', 'hilton', 'Hilton', 60000],
    ['Hilton Tokyo Odaiba', 'hilton', 'Hilton', 55000],
    ['InterContinental Tokyo Bay', 'ihg', 'InterContinental', 50000],
    ['ANA InterContinental Tokyo', 'ihg', 'InterContinental', 60000],
    ['Kimpton Shinjuku Tokyo', 'ihg', 'Kimpton', 70000],
  ],
  paris: [
    ['Park Hyatt Paris-Vendome', 'hyatt', 'Park Hyatt', 8],
    ['Hyatt Regency Paris Etoile', 'hyatt', 'Hyatt Regency', 5],
    ['Hotel du Louvre', 'hyatt', 'The Unbound Collection by Hyatt', 7],
    ['Paris Marriott Champs Elysees Hotel', 'marriott', 'Marriott', 95000],
    ['Le Meridien Etoile', 'marriott', 'Le Meridien', 55000],
    ['Prince de Galles, a Luxury Collection Hotel, Paris', 'marriott', 'The Luxury Collection', 110000],
    ['Hilton Paris Opera', 'hilton', 'Hilton', 70000],
    ['Waldorf Astoria Versailles - Trianon Palace', 'hilton', 'Waldorf Astoria', 120000],
    ['InterContinental Paris Le Grand', 'ihg', 'InterContinental', 90000],
    ['Hotel Indigo Paris - Opera', 'ihg', 'Hotel Indigo', 50000],
    ['Holiday Inn Paris - Gare de Lyon Bastille', 'ihg', 'Holiday Inn', 35000],
  ],
  london: [
    ['Andaz London Liverpool Street', 'hyatt', 'Andaz', 6],
    ['Hyatt Regency London - The Churchill', 'hyatt', 'Hyatt Regency', 6],
    ['Great Scotland Yard Hotel', 'hyatt', 'The Unbound Collection by Hyatt', 7],
    ['London Marriott Hotel County Hall', 'marriott', 'Marriott', 70000],
    ['St. Pancras Renaissance Hotel London', 'marriott', 'Renaissance', 75000],
    ['The London EDITION', 'marriott', 'EDITION', 90000],
    ['Conrad London St. James', 'hilton', 'Conrad', 80000],
    ['Hilton London Bankside', 'hilton', 'Hilton', 70000],
    ['The Trafalgar St. James London, Curio Collection by Hilton', 'hilton', 'Curio Collection', 65000],
    ['InterContinental London Park Lane', 'ihg', 'InterContinental', 80000],
    ['Kimpton Fitzroy London', 'ihg', 'Kimpton', 70000],
    ['Holiday Inn London - Kensington High St', 'ihg', 'Holiday Inn', 35000],
  ],
  maui: [
    ['Andaz Maui at Wailea Resort', 'hyatt', 'Andaz', 8],
    ['Hyatt Regency Maui Resort and Spa', 'hyatt', 'Hyatt Regency', 6],
    ['The Ritz-Carlton Maui, Kapalua', 'marriott', 'The Ritz-Carlton', 120000],
    ['Wailea Beach Resort - Marriott, Maui', 'marriott', 'Marriott', 85000],
    ['Sheraton Maui Resort & Spa', 'marriott', 'Sheraton', 80000],
    ['Grand Wailea, A Waldorf Astoria Resort', 'hilton', 'Waldorf Astoria', 150000],
    ['Embassy Suites by Hilton Maui Kaanapali Beach Resort', 'hilton', 'Embassy Suites', 75000],
    ['InterContinental Maui Wailea Resort', 'ihg', 'InterContinental', 85000],
    ['Holiday Inn Express Maui Kahului', 'ihg', 'Holiday Inn Express', 40000],
  ],
  cancun: [
    ['Hyatt Ziva Cancun', 'hyatt', 'Hyatt Ziva', 6],
    ['Hyatt Regency Cancun', 'hyatt', 'Hyatt Regency', 4],
    ['JW Marriott Cancun Resort & Spa', 'marriott', 'JW Marriott', 60000],
    ['The Westin Lagunamar Ocean Resort', 'marriott', 'Westin', 50000],
    ['Hilton Cancun Mar Caribe All-Inclusive Resort', 'hilton', 'Hilton', 90000],
    ['Waldorf Astoria Cancun', 'hilton', 'Waldorf Astoria', 110000],
    ['InterContinental Presidente Cancun Resort', 'ihg', 'InterContinental', 60000],
    ['Holiday Inn Cancun Arenas', 'ihg', 'Holiday Inn', 25000],
    ['Holiday Inn Express Cancun Zona Hotelera', 'ihg', 'Holiday Inn Express', 22000],
  ],
};

// World of Hyatt standard-room chart: [off-peak, standard, peak] by category.
const HYATT_CHART = {
  1: [3500, 5000, 6500],
  2: [6500, 8000, 9500],
  3: [9000, 12000, 15000],
  4: [12000, 15000, 18000],
  5: [17000, 20000, 23000],
  6: [21000, 25000, 29000],
  7: [25000, 30000, 35000],
  8: [35000, 40000, 45000],
};

module.exports = { CITIES, HOTELS, HYATT_CHART };
