#!/usr/bin/env python3
"""
System Design Quiz App - Backend Runner
"""

import subprocess
import sys
import os

def check_requirements():
    """Check if required packages are installed"""
    try:
        import fastapi
        import uvicorn
        import sqlalchemy
        print("✅ All required packages are installed")
        return True
    except ImportError as e:
        print(f"❌ Missing required package: {e}")
        print("Please run: pip install -r requirements.txt")
        return False

def seed_database():
    """Seed the database with quiz questions"""
    print("🌱 Seeding database with quiz questions...")
    try:
        os.chdir('backend')
        result = subprocess.run([sys.executable, 'seed_questions.py'], 
                              capture_output=True, text=True)
        if result.returncode == 0:
            print("✅ Database seeded successfully")
            print(result.stdout)
        else:
            print("❌ Failed to seed database")
            print(result.stderr)
        os.chdir('..')
    except Exception as e:
        print(f"❌ Error seeding database: {e}")

def run_server():
    """Run the FastAPI server"""
    print("🚀 Starting FastAPI server...")
    try:
        os.chdir('backend')
        subprocess.run([sys.executable, 'app.py'])
    except KeyboardInterrupt:
        print("\n👋 Server stopped")
    except Exception as e:
        print(f"❌ Error running server: {e}")

def main():
    print("🎯 System Design Quiz App - Backend Setup")
    print("=" * 50)
    
    if not check_requirements():
        return
    
    # Ask if user wants to seed database
    seed = input("Do you want to seed the database with questions? (y/n): ").lower()
    if seed in ['y', 'yes']:
        seed_database()
    
    print("\n" + "=" * 50)
    print("Starting the backend server...")
    print("API will be available at: http://localhost:8000")
    print("API Documentation: http://localhost:8000/docs")
    print("Press Ctrl+C to stop the server")
    print("=" * 50)
    
    run_server()

if __name__ == "__main__":
    main()

