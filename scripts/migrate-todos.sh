#!/bin/bash

# Todo Schema Migration Script
# This script helps migrate the todo schema to include title and dueDate fields

set -e  # Exit on any error

echo "🚀 Starting Todo Schema Migration..."

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo "❌ Error: Please run this script from the project root directory"
    exit 1
fi

# Check if Prisma is installed
if ! command -v npx &> /dev/null; then
    echo "❌ Error: npx is not installed. Please install Node.js and npm first."
    exit 1
fi

echo "📦 Installing dependencies if needed..."
npm install

echo "🗄️  Running database migration..."
cd prisma
npx ts-node migrate-todo-schema.ts

echo "🔧 Generating Prisma client..."
npx prisma generate

echo "✅ Migration completed successfully!"
echo ""
echo "📋 Next steps:"
echo "1. Restart your NestJS application"
echo "2. Test the new todo endpoints with title and dueDate fields"
echo "3. Check the documentation at docs/TODO_SCHEMA_UPDATE.md"
echo ""
echo "🎉 Your todos now have required title and dueDate fields!"
