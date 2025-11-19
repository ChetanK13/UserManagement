#!/bin/bash

# ===================================
# Quick Start Script for User Management Service
# ===================================
# This script automates the startup process

set -e  # Exit on error

echo "╔════════════════════════════════════════════════════════════════╗"
echo "║  Auth & User Management Service - Quick Start Setup           ║"
echo "╚════════════════════════════════════════════════════════════════╝"
echo ""

# Step 1: Check prerequisites
echo "📋 Step 1: Checking prerequisites..."
command -v node >/dev/null 2>&1 || { echo "❌ Node.js not found"; exit 1; }
command -v npm >/dev/null 2>&1 || { echo "❌ npm not found"; exit 1; }
command -v mysql >/dev/null 2>&1 || { echo "⚠️  MySQL client not found (optional)"; }

NODE_VERSION=$(node -v)
NPM_VERSION=$(npm -v)
echo "✅ Node.js: $NODE_VERSION"
echo "✅ npm: $NPM_VERSION"
echo ""

# Step 2: Create .env if not exists
echo "⚙️  Step 2: Setting up environment..."
if [ ! -f .env ]; then
    if [ -f .env.example ]; then
        cp .env.example .env
        echo "✅ Created .env from .env.example"
        echo "   📝 Please edit .env with your database credentials"
    else
        echo "❌ .env.example not found"
        exit 1
    fi
else
    echo "✅ .env already exists"
fi
echo ""

# Step 3: Install dependencies
echo "📦 Step 3: Installing dependencies..."
npm install
echo "✅ Dependencies installed"
echo ""

# Step 4: Database setup info
echo "🗄️  Step 4: Database setup instructions"
echo ""
echo "   ⚠️  MANUAL STEPS REQUIRED:"
echo ""
echo "   Run the following MySQL commands:"
echo "   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "   mysql -u root -p"
echo "   CREATE DATABASE user_management CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
echo "   EXIT;"
echo ""
echo "   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
read -p "Press Enter when database is created and .env is configured..."
echo ""

# Step 5: Run migrations
echo "📊 Step 5: Running database migrations..."
npx sequelize-cli db:migrate
echo "✅ Migrations completed"
echo ""

# Step 6: Seed data
echo "🌱 Step 6: Seeding initial data..."
npx sequelize-cli db:seed:all
echo "✅ Data seeded"
echo ""

# Step 7: Start server
echo "🚀 Step 7: Starting development server..."
echo ""
echo "╔════════════════════════════════════════════════════════════════╗"
echo "║                     🎉 Setup Complete!                        ║"
echo "╠════════════════════════════════════════════════════════════════╣"
echo "║                                                                ║"
echo "║  Server will start on: http://localhost:3000                  ║"
echo "║  Default credentials:                                         ║"
echo "║    Email: admin@system.local                                  ║"
echo "║    Password: Admin@123456                                     ║"
echo "║                                                                ║"
echo "║  📝 NEXT STEPS:                                               ║"
echo "║    1. Press Ctrl+C to stop server when ready                  ║"
echo "║    2. In new terminal: npm test                               ║"
echo "║    3. Import postman_collection.json into Postman             ║"
echo "║    4. Read API_DOCUMENTATION.md for endpoints                 ║"
echo "║                                                                ║"
echo "╚════════════════════════════════════════════════════════════════╝"
echo ""

# Start dev server
npm run dev
