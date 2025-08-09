#!/bin/bash

# Start the frontend development server

echo "🚀 Starting Visual Chunking Platform Frontend..."

# Check if frontend directory exists
if [ ! -d "frontend" ]; then
    echo "❌ Frontend directory not found."
    exit 1
fi

cd frontend

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "❌ Node modules not installed. Please run ./setup.sh first."
    exit 1
fi

echo "✅ Starting React development server on http://localhost:3000"
echo "🛑 Press Ctrl+C to stop the server"
echo ""

# Start the development server
npm start
