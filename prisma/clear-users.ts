import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function clearAllUsers() {
  try {
    console.log('Starting user deletion process...');
    
    // First, check if there are any users to delete
    const userCount = await prisma.user.count();
    console.log(`Found ${userCount} users in the database`);
    
    if (userCount === 0) {
      console.log('No users found. Database is already empty.');
      return;
    }
    
    // Delete all todos first (due to foreign key constraints)
    const todoCount = await prisma.todo.count();
    if (todoCount > 0) {
      console.log(`Deleting ${todoCount} todos first...`);
      await prisma.todo.deleteMany();
      console.log('All todos deleted successfully');
    }
    
    // Delete all users
    console.log('Deleting all users...');
    const deleteResult = await prisma.user.deleteMany();
    
    console.log(`Successfully deleted ${deleteResult.count} users`);
    console.log('User database cleared successfully!');
    
  } catch (error) {
    console.error('Error occurred while clearing users:', error);
    
    // Provide specific error messages for common issues
    if (error instanceof Error) {
      if (error.message.includes('connection')) {
        console.error('Database connection failed. Please check your DATABASE_URL and ensure the database is running.');
      } else if (error.message.includes('permission')) {
        console.error('Permission denied. Please check your database user permissions.');
      } else {
        console.error('Unexpected error:', error.message);
      }
    }
    
    process.exit(1);
  } finally {
    await prisma.$disconnect();
    console.log('Database connection closed.');
  }
}

// Only run if this script is executed directly
if (require.main === module) {
  clearAllUsers()
    .then(() => {
      console.log('Script completed successfully');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Script failed:', error);
      process.exit(1);
    });
}

export { clearAllUsers };
