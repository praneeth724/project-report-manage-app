import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

/** Monday 00:00 UTC of the week containing `date`. */
function startOfWeek(date) {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const day = d.getUTCDay(); // 0 = Sunday
  const diff = day === 0 ? -6 : 1 - day;
  d.setUTCDate(d.getUTCDate() + diff);
  return d;
}

function addDays(date, days) {
  const d = new Date(date);
  d.setUTCDate(d.getUTCDate() + days);
  return d;
}

const TASK_POOL = [
  'Implemented responsive navbar component',
  'Fixed login redirect bug reported by QA',
  'Wrote unit tests for the payments service',
  'Refactored the reports API pagination',
  'Reviewed 4 pull requests',
  'Updated API documentation',
  'Optimized dashboard query (2.1s -> 300ms)',
  'Designed the new onboarding flow mockups',
  'Set up CI pipeline for staging deployments',
  'Migrated user table to new schema',
  'Integrated email notification service',
  'Prepared client demo environment',
];

const PLANNED_POOL = [
  'Finish the export-to-PDF feature',
  'Start integration tests for auth flows',
  'Pair with design on empty states',
  'Investigate slow queries on the reports table',
  'Ship the notifications settings page',
  'Prepare sprint retro notes',
  'Polish mobile layout for the dashboard',
  'Add rate limiting to public endpoints',
];

const BLOCKER_POOL = [
  'Waiting for staging DB credentials from DevOps',
  'Client has not confirmed the final color palette',
  'Third-party API rate limits slowing down testing',
  null,
  null,
  null,
];

function pick(arr, n) {
  return [...arr].sort(() => Math.random() - 0.5).slice(0, n);
}

async function main() {
  console.log('Seeding database...');

  const password = await bcrypt.hash('Password123!', 10);

  const manager = await prisma.user.upsert({
    where: { email: 'manager@teampulse.dev' },
    update: {},
    create: { name: 'Maya Fernando', email: 'manager@teampulse.dev', password, role: 'MANAGER' },
  });

  const memberData = [
    { name: 'Kavindu Praneeth', email: 'kavindu@teampulse.dev' },
    { name: 'Sahan Perera', email: 'sahan@teampulse.dev' },
    { name: 'Ishara Silva', email: 'ishara@teampulse.dev' },
    { name: 'Dilini Jayawardena', email: 'dilini@teampulse.dev' },
  ];

  const members = [];
  for (const m of memberData) {
    members.push(
      await prisma.user.upsert({
        where: { email: m.email },
        update: {},
        create: { ...m, password, role: 'MEMBER' },
      })
    );
  }

  const projectData = [
    { name: 'Client A Website', description: 'E-commerce rebuild for Client A', color: '#6366f1' },
    { name: 'Internal Tooling', description: 'Admin panel and internal CLI tools', color: '#10b981' },
    { name: 'R&D', description: 'Prototypes and technical research', color: '#f59e0b' },
    { name: 'Marketing', description: 'Landing pages and campaign support', color: '#ec4899' },
  ];

  const projects = [];
  for (const p of projectData) {
    projects.push(
      await prisma.project.upsert({ where: { name: p.name }, update: {}, create: p })
    );
  }

  // Assign each member to two projects
  for (let i = 0; i < members.length; i++) {
    const assigned = [projects[i % projects.length], projects[(i + 1) % projects.length]];
    for (const project of assigned) {
      await prisma.projectMember.upsert({
        where: { userId_projectId: { userId: members[i].id, projectId: project.id } },
        update: {},
        create: { userId: members[i].id, projectId: project.id },
      });
    }
  }

  // Reports for the last 6 weeks (current week included)
  const thisWeek = startOfWeek(new Date());
  let created = 0;

  for (let w = 5; w >= 0; w--) {
    const weekStart = addDays(thisWeek, -7 * w);
    const weekEnd = addDays(weekStart, 6);

    for (let i = 0; i < members.length; i++) {
      const member = members[i];

      // Leave some gaps: current week ~half pending, older weeks occasionally missing
      if (w === 0 && i % 2 === 0) continue;
      if (w > 0 && Math.random() < 0.12) continue;

      const isDraft = w === 0 && Math.random() < 0.4;
      // Some reports were submitted after the week ended -> "late"
      const late = !isDraft && Math.random() < 0.2;
      const submittedAt = isDraft
        ? null
        : late
          ? addDays(weekEnd, 2)
          : addDays(weekStart, 4 + Math.floor(Math.random() * 2));

      const project = projects[(i + w) % projects.length];

      await prisma.report.upsert({
        where: { userId_weekStart: { userId: member.id, weekStart } },
        update: {},
        create: {
          userId: member.id,
          projectId: project.id,
          weekStart,
          weekEnd,
          tasksCompleted: pick(TASK_POOL, 3 + Math.floor(Math.random() * 3)).join('\n'),
          tasksPlanned: pick(PLANNED_POOL, 2 + Math.floor(Math.random() * 3)).join('\n'),
          blockers: BLOCKER_POOL[Math.floor(Math.random() * BLOCKER_POOL.length)],
          hoursWorked: 32 + Math.floor(Math.random() * 14),
          notes: Math.random() < 0.3 ? 'Demo recording: https://drive.google.com/example' : null,
          status: isDraft ? 'DRAFT' : 'SUBMITTED',
          submittedAt,
        },
      });
      created++;
    }
  }

  console.log(`Seeded: 1 manager, ${members.length} members, ${projects.length} projects, ${created} reports.`);
  console.log('Login with manager@teampulse.dev / Password123! (manager)');
  console.log('       or kavindu@teampulse.dev / Password123! (member)');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
