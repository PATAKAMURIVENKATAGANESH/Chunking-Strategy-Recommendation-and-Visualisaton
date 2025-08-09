#!/bin/bash

# Start both backend and frontend in parallel

echo "🚀 Starting Visual Chunking Platform (Full Stack)..."

# Function to handle cleanup
cleanup() {
    echo ""
    echo "🛑 Shutting down servers..."
    pkill -f "python main.py"
    pkill -f "npm start"
    exit 0
}

# Set up trap for cleanup
trap cleanup SIGINT SIGTERM

# Start backend in background
echo "📡 Starting backend server..."
./start-backend.sh &
BACKEND_PID=$!

# Wait a moment for backend to start
sleep 3

# Start frontend in background
echo "🌐 Starting frontend server..."
./start-frontend.sh &
FRONTEND_PID=$!

echo ""
echo "✅ Both servers started!"
echo "🌐 Frontend: http://localhost:3000"
echo "📡 Backend: http://localhost:8000"
echo "📚 API Docs: http://localhost:8000/docs"
echo ""
echo "🛑 Press Ctrl+C to stop both servers"

# Wait for both processes
wait $BACKEND_PID $FRONTEND_PID
