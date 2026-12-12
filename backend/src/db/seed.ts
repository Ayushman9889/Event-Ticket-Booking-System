/**
 * Idempotent seed: creates the admin account, a demo user and a set of
 * sample upcoming events. Safe to run multiple times.
 */
import bcrypt from 'bcryptjs';
import 'dotenv/config';
import { prisma } from './prisma';

const DAY = 24 * 60 * 60 * 1000;
const at = (days: number, hour: number) => {
  const d = new Date(Date.now() + days * DAY);
  d.setUTCHours(hour, 0, 0, 0);
  return d;
};

const events = [
  { code: 'NEON-NIGHTS', name: 'Neon Nights Live', category: 'concert', venue: 'Skyline Arena, Mumbai', startsAt: at(6, 14), priceCents: 249900, seatsAvailable: 320, description: 'Synth-pop headliners and a laser show that lights up the whole skyline.' },
  { code: 'DEVCONF-27', name: 'DevConf Bengaluru', category: 'conference', venue: 'KTPO Convention Centre, Bengaluru', startsAt: at(12, 4), priceCents: 499900, seatsAvailable: 800, description: 'Two tracks of talks on cloud, AI and developer productivity, plus hands-on workshops.' },
  { code: 'DERBY-FINAL', name: 'City Derby Final', category: 'sports', venue: 'Salt Lake Stadium, Kolkata', startsAt: at(9, 13), priceCents: 89900, seatsAvailable: 1500, description: 'The season decider. Ninety minutes, one trophy, sixty thousand voices.' },
  { code: 'HAMLET-REDUX', name: 'Hamlet: Redux', category: 'theatre', venue: 'Prithvi Theatre, Mumbai', startsAt: at(4, 14), priceCents: 120000, seatsAvailable: 6, description: 'A modern, minimalist retelling of the classic tragedy. Almost sold out!' },
  { code: 'LAUGH-RIOT', name: 'Laugh Riot: Stand-up Special', category: 'comedy', venue: 'The Habitat, Delhi', startsAt: at(3, 15), priceCents: 79900, seatsAvailable: 0, description: 'Five comics, one mic, zero filter.' },
  { code: 'SUNBURN-27', name: 'Sunset Sound Festival', category: 'festival', venue: 'Vagator Beach, Goa', startsAt: at(25, 10), priceCents: 349900, seatsAvailable: 2000, description: 'Three stages, sunset sets and food trucks by the sea.' },
  { code: 'UX-WORKSHOP', name: 'Hands-on UX Research Workshop', category: 'workshop', venue: 'WeWork Galaxy, Bengaluru', startsAt: at(15, 5), priceCents: 150000, seatsAvailable: 40, description: 'Learn interviewing, synthesis and usability testing in one practical day.' },
  { code: 'JAZZ-MONSOON', name: 'Monsoon Jazz Evening', category: 'concert', venue: 'NCPA, Mumbai', startsAt: at(18, 14), priceCents: 180000, seatsAvailable: 150, description: 'Smooth standards and new originals from a seven-piece band.' },
  { code: 'IPL-CLASSIC', name: 'T20 Rivalry Classic', category: 'sports', venue: 'Wankhede Stadium, Mumbai', startsAt: at(21, 14), priceCents: 150000, seatsAvailable: 900, description: 'Floodlights, sixes and a sell-out crowd.' },
];

async function main() {
  const adminEmail = (process.env.ADMIN_EMAIL ?? 'admin@tickethub.dev').toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD ?? 'Admin@12345';

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: { role: 'ADMIN' },
    create: { name: 'TicketHub Admin', email: adminEmail, passwordHash: await bcrypt.hash(adminPassword, 10), role: 'ADMIN' },
  });
  await prisma.user.upsert({
    where: { email: 'demo@tickethub.dev' },
    update: {},
    create: { name: 'Demo User', email: 'demo@tickethub.dev', passwordHash: await bcrypt.hash('Demo@12345', 10) },
  });

  for (const event of events) {
    await prisma.event.upsert({ where: { code: event.code }, update: {}, create: event });
  }
  console.log(`Seeded admin (${adminEmail}), demo user (demo@tickethub.dev) and ${events.length} events.`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
