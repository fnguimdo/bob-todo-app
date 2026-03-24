#!/bin/bash

# Todo App Backend - Quick Start Script

echo "🚀 Starting Todo App Backend Setup..."
echo ""

# Check if virtual environment exists
if [ ! -d "venv" ]; then
    echo "📦 Creating virtual environment..."
    python3 -m venv venv
    echo "✅ Virtual environment created"
else
    echo "✅ Virtual environment already exists"
fi

echo ""
echo "🔧 Activating virtual environment..."
source venv/bin/activate

echo ""
echo "📥 Installing dependencies..."
pip install -r requirements.txt

echo ""
echo "🗄️  Initializing database..."
python3 -c "from app import app, db; app.app_context().push(); db.create_all(); print('✅ Database initialized')"

echo ""
echo "✨ Setup complete!"
echo ""
echo "🎯 Starting Flask server..."
echo "📍 API will be available at: http://localhost:5000"
echo "📍 Health check: http://localhost:5000/api/health"
echo ""
echo "Press Ctrl+C to stop the server"
echo ""

python3 app.py

# Made with Bob
