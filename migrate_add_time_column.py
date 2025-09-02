#!/usr/bin/env python3
"""
Migration script to add time column to existing expenses table.
This script will add a time column with default values for existing records.
"""

import sqlite3
import os
from datetime import datetime

def migrate_database():
    """Add time column to existing expenses table"""
    
    # Database path
    db_path = 'expense_tracker.db'
    
    if not os.path.exists(db_path):
        print(f"Database {db_path} not found. Skipping migration.")
        return
    
    try:
        # Connect to database
        conn = sqlite3.connect(db_path)
        cursor = conn.cursor()
        
        print("Starting migration: Adding time column to expenses table...")
        
        # Check if time column already exists
        cursor.execute("PRAGMA table_info(expenses)")
        columns = [column[1] for column in cursor.fetchall()]
        
        if 'time' in columns:
            print("Time column already exists. Skipping migration.")
            conn.close()
            return
        
        # Add time column
        print("Adding time column...")
        cursor.execute("ALTER TABLE expenses ADD COLUMN time TEXT")
        
        # Update existing records with a default time (current time when migration runs)
        print("Updating existing records with default time...")
        default_time = datetime.now().strftime('%I:%M %p')
        cursor.execute("UPDATE expenses SET time = ? WHERE time IS NULL", (default_time,))
        
        # Commit changes
        conn.commit()
        
        # Verify the migration
        cursor.execute("SELECT COUNT(*) FROM expenses")
        total_records = cursor.fetchone()[0]
        
        cursor.execute("SELECT COUNT(*) FROM expenses WHERE time IS NOT NULL")
        records_with_time = cursor.fetchone()[0]
        
        print(f"Migration completed successfully!")
        print(f"Total records: {total_records}")
        print(f"Records with time: {records_with_time}")
        
        conn.close()
        
    except Exception as e:
        print(f"Migration failed: {e}")
        if 'conn' in locals():
            conn.close()

if __name__ == "__main__":
    migrate_database()
