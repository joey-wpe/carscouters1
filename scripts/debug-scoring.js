const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Inline the scoring function to debug
function calculateScore(input) {
  let totalPenalty = 0;
  const breakdown = {
    recallPenalty: 0,
    complaintPenalty: 0,
    criticalIssuePenalty: 0,
    mileageProximityPenalty: 0,
  };

  // NHTSA recall penalty (diminishing returns after 3 recalls)
  breakdown.recallPenalty = input.nhtsaRecallCount <= 3
    ? input.nhtsaRecallCount * 5
    : 15 + Math.log(input.nhtsaRecallCount - 2) * 3;
  totalPenalty += breakdown.recallPenalty;

  // NHTSA complaint penalty (normalized per 10k units sold)
  const normalizedComplaints = (input.nhtsaComplaintCount / Math.max(input.estimatedSalesVolume, 1)) * 10000;
  breakdown.complaintPenalty = Math.min(normalizedComplaints * 2, 20);
  totalPenalty += breakdown.complaintPenalty;

  // Weighted issue penalty - no hard cap, scales naturally with severity and quantity
  const severityWeights = { 1: 0.8, 2: 2, 3: 4 };
  const issuePenalty = input.criticalIssues.reduce((sum, issue) => {
    const weight = severityWeights[issue.severity] || 1;
    return sum + (issue.confidence * weight);
  }, 0);
  breakdown.criticalIssuePenalty = issuePenalty;
  totalPenalty += breakdown.criticalIssuePenalty;

  // Mileage proximity penalty
  const mileageProximityPenalty = input.criticalIssues
    .filter(issue => issue.mileageOnsetLow && input.currentMileage >= issue.mileageOnsetLow)
    .reduce((sum, issue) => {
      if (!issue.mileageOnsetLow) return sum;
      const proximity = Math.max(0, 1 - (input.currentMileage - issue.mileageOnsetLow) / 50000);
      return sum + (proximity * issue.severity * 2);
    }, 0);
  breakdown.mileageProximityPenalty = mileageProximityPenalty;
  totalPenalty += breakdown.mileageProximityPenalty;

  const score = Math.max(0, Math.min(100, 100 - totalPenalty));

  return {
    score,
    totalPenalty,
    breakdown,
  };
}

async function analyzeScoring() {
  const malibu = await prisma.vehicle.findFirst({
    where: { make: 'Chevrolet', model: { contains: 'Malibu' } },
    include: { issues: true }
  });

  const camry = await prisma.vehicle.findFirst({
    where: { make: 'Toyota', model: 'Camry' },
    include: { issues: true }
  });

  console.log('\n=== MALIBU SCORING ===');
  console.log('Total issues:', malibu.issues.length);
  console.log('Issues detail:');
  malibu.issues.forEach(i => {
    console.log(`  [Sev ${i.severity}, Conf ${i.confidence}] ${i.title}`);
  });

  const malibuScore = calculateScore({
    nhtsaRecallCount: 0,
    nhtsaComplaintCount: 0,
    estimatedSalesVolume: 100000,
    criticalIssues: malibu.issues.map(i => ({
      severity: i.severity,
      confidence: i.confidence,
      mileageOnsetLow: i.mileageOnsetLow,
      mileageOnsetHigh: i.mileageOnsetHigh,
    })),
    currentMileage: 50000,
  });

  console.log('\nScore:', malibuScore.score);
  console.log('Total Penalty:', malibuScore.totalPenalty);
  console.log('Breakdown:', JSON.stringify(malibuScore.breakdown, null, 2));

  console.log('\n=== CAMRY SCORING ===');
  console.log('Total issues:', camry.issues.length);
  console.log('Issues detail:');
  camry.issues.forEach(i => {
    console.log(`  [Sev ${i.severity}, Conf ${i.confidence}] ${i.title}`);
  });

  const camryScore = calculateScore({
    nhtsaRecallCount: 0,
    nhtsaComplaintCount: 0,
    estimatedSalesVolume: 100000,
    criticalIssues: camry.issues.map(i => ({
      severity: i.severity,
      confidence: i.confidence,
      mileageOnsetLow: i.mileageOnsetLow,
      mileageOnsetHigh: i.mileageOnsetHigh,
    })),
    currentMileage: 50000,
  });

  console.log('\nScore:', camryScore.score);
  console.log('Total Penalty:', camryScore.totalPenalty);
  console.log('Breakdown:', JSON.stringify(camryScore.breakdown, null, 2));

  await prisma.$disconnect();
}

analyzeScoring();
