const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function findDuplicates() {
  const vehicles = await prisma.vehicle.findMany({
    include: { issues: true }
  });

  console.log('\n=== VEHICLES WITH DUPLICATE ISSUES ===\n');

  let totalDuplicates = 0;

  for (const vehicle of vehicles) {
    const issueMap = new Map();
    const duplicates = [];

    for (const issue of vehicle.issues) {
      const key = `${issue.component}:${issue.title}`;
      if (issueMap.has(key)) {
        issueMap.set(key, issueMap.get(key) + 1);
      } else {
        issueMap.set(key, 1);
      }
    }

    // Find entries with count > 1
    for (const [key, count] of issueMap.entries()) {
      if (count > 1) {
        duplicates.push({ key, count });
        totalDuplicates += (count - 1);
      }
    }

    if (duplicates.length > 0) {
      console.log(`${vehicle.make} ${vehicle.model} (${vehicle.slug})`);
      console.log(`  Total issues: ${vehicle.issues.length}`);
      duplicates.forEach(d => {
        console.log(`  ❌ "${d.key}" appears ${d.count} times (${d.count - 1} duplicate${d.count > 2 ? 's' : ''})`);
      });
      console.log('');
    }
  }

  console.log(`\nTotal duplicate entries across all vehicles: ${totalDuplicates}`);
  console.log(`\nTo fix: Open your Google Sheets and remove duplicate rows from the Issues-* tabs\n`);

  await prisma.$disconnect();
}

findDuplicates();
