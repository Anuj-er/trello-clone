#!/bin/bash

# Ensure we are in the directory where the script is located
cd "$(dirname "$0")"

echo "Starting Trello Clone..."

# Start the backend in the background
echo "-> Starting Backend (Express)..."
cd backend
npm run dev &
BACKEND_PID=$!

# Switch to the frontend directory and start it in the foreground
echo "-> Starting Frontend (Next.js)..."
cd ../frontend
npm run dev

# If you stop the frontend (Ctrl+C), this ensures the backend stops too
trap "kill $BACKEND_PID" EXIT
