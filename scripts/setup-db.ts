// Run this script after setting up your Neon database connection
// Usage: npx tsx scripts/setup-db.ts

import { PrismaClient } from '@prisma/client';

async function setupDatabase() {
  console.log('🚀 Setting up QueryHub database...');
  
  try {
    // Test database connection
    const prisma = new PrismaClient();
    
    console.log('📡 Testing database connection...');
    await prisma.$queryRaw`SELECT 1`;
    console.log('✅ Database connection successful!');
    
    // The database tables will be created automatically when you run:
    // npx prisma db push
    
    console.log('\n📋 Next steps:');
    console.log('1. Make sure your DATABASE_URL is set in .env.local');
    console.log('2. Run: npx prisma db push');
    console.log('3. Run: npx prisma generate');
    console.log('4. Start the development server: npm run dev');
    
    await prisma.$disconnect();
  } catch (error) {
    console.error('❌ Database setup failed:', error);
    process.exit(1);
  }
}

setupDatabase();