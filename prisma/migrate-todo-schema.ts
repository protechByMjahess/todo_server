import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function migrateTodoSchema() {
  try {
    console.log('Starting todo schema migration...');

    // Add title column
    await prisma.$executeRaw`
      ALTER TABLE todos 
      ADD COLUMN title VARCHAR(255) NOT NULL DEFAULT 'Untitled Todo'
    `;
    console.log('✅ Added title column');

    // Rename date column to dueDate
    await prisma.$executeRaw`
      ALTER TABLE todos 
      RENAME COLUMN date TO due_date
    `;
    console.log('✅ Renamed date column to due_date');

    // Remove the default value from title after migration
    await prisma.$executeRaw`
      ALTER TABLE todos 
      ALTER COLUMN title DROP DEFAULT
    `;
    console.log('✅ Removed default value from title column');

    console.log('🎉 Todo schema migration completed successfully!');
  } catch (error) {
    console.error('❌ Migration failed:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the migration if this file is executed directly
if (require.main === module) {
  migrateTodoSchema()
    .then(() => {
      console.log('Migration completed successfully');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Migration failed:', error);
      process.exit(1);
    });
}

export { migrateTodoSchema };
