const { PrismaClient } = require('@prisma/client')
const fs = require('fs')
const path = require('path')

const prisma = new PrismaClient()

async function main() {
  console.log('Starting seed...')

  const issuesData = JSON.parse(
    fs.readFileSync(path.join(__dirname, '../data/issues.json'), 'utf-8')
  )

  for (const entry of issuesData) {
    const { vehicle: vehicleData, issues } = entry

    // Create or update vehicle
    const vehicle = await prisma.vehicle.upsert({
      where: { slug: vehicleData.slug },
      update: {
        ...vehicleData,
        categories: JSON.stringify(vehicleData.categories),
      },
      create: {
        ...vehicleData,
        categories: JSON.stringify(vehicleData.categories),
      },
    })

    console.log(`✓ Vehicle: ${vehicle.make} ${vehicle.model}`)

    // Create issues
    for (const issueData of issues) {
      await prisma.issue.create({
        data: {
          ...issueData,
          vehicleId: vehicle.id,
        },
      })
      console.log(`  ✓ Issue: ${issueData.title}`)
    }
  }

  console.log('Seed completed!')
}

main()
  .catch(e => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
