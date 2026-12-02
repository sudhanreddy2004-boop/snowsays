/**
 * seed.ts — Seeds the database with realistic intercity bus journeys & test accounts.
 *
 * Usage:
 *   npm run seed
 *
 * Creates / updates:
 *   - 1 operator/organizer account  (organizer@example.com / Password123!)
 *   - 2 passenger accounts          (alice@example.com     / Password123!)
 *                                   (bob@example.com       / Password123!)
 *   - 6 realistic intercity bus routes with fares, boarding & dropping points
 *   - Sample confirmed bookings on specific seats so the 2+2 seat map shows realistic availability
 *
 * Safe to run multiple times (idempotent).
 */

import bcrypt from 'bcrypt';
import { pool } from '../src/config/database';

const SALT_ROUNDS = 12;

async function seed(): Promise<void> {
  console.log('[SEED] Starting database seed...');

  const passwordHash = await bcrypt.hash('Password123!', SALT_ROUNDS);

  // ── Users ────────────────────────────────────────────────────────────────
  await pool.query(`
    INSERT INTO users (id, name, email, password_hash, role) VALUES
      ('00000000-0000-0000-0000-000000000001', 'Fleet Operator',  'organizer@example.com', $1, 'ORGANIZER'),
      ('00000000-0000-0000-0000-000000000002', 'Alice Smith',     'alice@example.com',     $1, 'USER'),
      ('00000000-0000-0000-0000-000000000003', 'Bob Jones',       'bob@example.com',       $1, 'USER')
    ON CONFLICT (email) DO NOTHING
  `, [passwordHash]);
  console.log('[SEED] ✓ Users seeded.');

  // ── Intercity Bus Routes ─────────────────────────────────────────────────
  await pool.query(`
    INSERT INTO events (
      id, organizer_id, name, description, location, event_date, capacity,
      category, origin_city, destination_city, bus_type, boarding_point, dropping_point, price_inr
    ) VALUES
      (
        '10000000-0000-0000-0000-000000000004',
        '00000000-0000-0000-0000-000000000001',
        'Airavat Club Class: Bangalore → Mysore',
        'Non-stop express AC luxury coach with reclining seats, WiFi, USB charging ports, and live GPS tracking.',
        'Bangalore → Mysore',
        NOW() + INTERVAL '3 days',
        40,
        'BUS',
        'Bangalore',
        'Mysore',
        'Volvo AC Multi-Axle (2+2)',
        'Majestic Bus Terminal, Platform 4',
        'Mysore Suburban Bus Stand',
        450
      ),
      (
        '10000000-0000-0000-0000-000000000001',
        '00000000-0000-0000-0000-000000000001',
        'Orange Volvo 9600: Hyderabad → Bangalore',
        'Overnight highway express featuring wide ergonomic push-back seats, reading lights, water bottle & blanket.',
        'Hyderabad → Bangalore',
        NOW() + INTERVAL '5 days',
        36,
        'BUS',
        'Hyderabad',
        'Bangalore',
        'Volvo 9600 AC Seater (2+2)',
        'Gachibowli ORR Junction, Hyderabad',
        'Silk Board Flyover, Bangalore',
        1199
      ),
      (
        '10000000-0000-0000-0000-000000000002',
        '00000000-0000-0000-0000-000000000001',
        'Coastal Cruiser: Chennai → Pondicherry',
        'Scenic East Coast Road (ECR) morning shuttle with panoramic windows, chilled AC, and single highway pitstop.',
        'Chennai → Pondicherry',
        NOW() + INTERVAL '7 days',
        32,
        'BUS',
        'Chennai',
        'Pondicherry',
        'BharatBenz Executive AC (2+2)',
        'Koyambedu CMBT, Gate 2',
        'Pondicherry New Bus Stand',
        399
      ),
      (
        '10000000-0000-0000-0000-000000000003',
        '00000000-0000-0000-0000-000000000001',
        'Shivneri Express: Mumbai → Pune',
        'High-frequency expressway coach via Lonavala with punctuality guarantee and spacious legroom.',
        'Mumbai → Pune',
        NOW() + INTERVAL '2 days',
        40,
        'BUS',
        'Mumbai',
        'Pune',
        'Scania Metrolink AC (2+2)',
        'Dadar East TT Circle, Mumbai',
        'Shivajinagar Bus Stand, Pune',
        520
      ),
      (
        '10000000-0000-0000-0000-000000000005',
        '00000000-0000-0000-0000-000000000001',
        'Pink City Goldline: Delhi → Jaipur',
        'Premium NH-48 express coach with onboard washroom, WiFi entertainment, and dedicated luggage hold.',
        'Delhi → Jaipur',
        NOW() + INTERVAL '10 days',
        36,
        'BUS',
        'Delhi',
        'Jaipur',
        'Volvo B11R AC Luxury (2+2)',
        'Kashmiri Gate ISBT, Bay 9',
        'Sindhi Camp Terminal, Jaipur',
        680
      ),
      (
        '10000000-0000-0000-0000-000000000006',
        '00000000-0000-0000-0000-000000000001',
        'Misty Hills Coach: Kochi → Munnar',
        'Hill-route comfortable mini-coach with experienced ghat drivers and wide mountain-view windows.',
        'Kochi → Munnar',
        NOW() + INTERVAL '14 days',
        28,
        'BUS',
        'Kochi',
        'Munnar',
        'Eicher Skyline Pro AC (2+2)',
        'Vytilla Mobility Hub, Kochi',
        'Munnar Town Bus Stand',
        590
      )
    ON CONFLICT (id) DO UPDATE SET
      name             = EXCLUDED.name,
      description      = EXCLUDED.description,
      location         = EXCLUDED.location,
      capacity         = EXCLUDED.capacity,
      category         = EXCLUDED.category,
      origin_city      = EXCLUDED.origin_city,
      destination_city = EXCLUDED.destination_city,
      bus_type         = EXCLUDED.bus_type,
      boarding_point   = EXCLUDED.boarding_point,
      dropping_point   = EXCLUDED.dropping_point,
      price_inr        = EXCLUDED.price_inr
  `);
  console.log('[SEED] ✓ Bus routes seeded.');

  // ── Sample confirmed seat bookings (so seat maps show realistic occupied seats) ──
  const sampleBookings: Array<{
    holdId: string;
    bookingId: string;
    eventId: string;
    seats: string[];
  }> = [
    {
      holdId: '20000000-0000-0000-0000-000000000001',
      bookingId: '30000000-0000-0000-0000-000000000001',
      eventId: '10000000-0000-0000-0000-000000000001',
      seats: ['1A', '1B', '2C', '2D'],
    },
    {
      holdId: '20000000-0000-0000-0000-000000000002',
      bookingId: '30000000-0000-0000-0000-000000000002',
      eventId: '10000000-0000-0000-0000-000000000002',
      seats: ['1C', '1D', '3A'],
    },
    {
      holdId: '20000000-0000-0000-0000-000000000003',
      bookingId: '30000000-0000-0000-0000-000000000003',
      eventId: '10000000-0000-0000-0000-000000000003',
      seats: ['2A', '2B', '4C', '4D', '5A'],
    },
    {
      holdId: '20000000-0000-0000-0000-000000000005',
      bookingId: '30000000-0000-0000-0000-000000000005',
      eventId: '10000000-0000-0000-0000-000000000005',
      seats: ['1A', '1B', '1C', '1D', '3C', '3D'],
    },
  ];

  for (const item of sampleBookings) {
    await pool.query(
      `INSERT INTO holds (id, user_id, event_id, quantity, seat_numbers, status, expires_at)
       VALUES ($1, '00000000-0000-0000-0000-000000000003', $2, $3, $4, 'CONFIRMED', NOW() + INTERVAL '1 day')
       ON CONFLICT (id) DO NOTHING`,
      [item.holdId, item.eventId, item.seats.length, item.seats]
    );
    await pool.query(
      `INSERT INTO bookings (id, user_id, event_id, hold_id, quantity, seat_numbers, status)
       VALUES ($1, '00000000-0000-0000-0000-000000000003', $2, $3, $4, $5, 'CONFIRMED')
       ON CONFLICT (id) DO NOTHING`,
      [item.bookingId, item.eventId, item.holdId, item.seats.length, item.seats]
    );
  }
  console.log('[SEED] ✓ Sample seat reservations seeded.');

  console.log('[SEED] ─────────────────────────────────────────');
  console.log('[SEED] Seed complete! Test credentials:');
  console.log('[SEED]   Organizer: organizer@example.com / Password123!');
  console.log('[SEED]   User:      alice@example.com     / Password123!');
  console.log('[SEED]   User:      bob@example.com       / Password123!');
  console.log('[SEED] ─────────────────────────────────────────');

  await pool.end();
}

seed().catch((err) => {
  console.error('[SEED] Error:', err);
  process.exit(1);
});
