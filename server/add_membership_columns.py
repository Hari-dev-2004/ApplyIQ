"""
Script to add membership columns to the users table.
Run this once to update your database schema.
Uses sync psycopg2 to avoid Windows async issues.
"""
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

import psycopg2

def add_membership_columns():
    """Add membership columns to users table if they don't exist."""
    
    # Get database URL from environment
    database_url = os.getenv("DATABASE_URL")
    
    if not database_url:
        print("✗ DATABASE_URL not found in environment")
        return
    
    # Convert to psycopg2 format if needed
    if database_url.startswith("postgresql+"):
        database_url = database_url.replace("postgresql+psycopg://", "postgresql://")
        database_url = database_url.replace("postgresql+asyncpg://", "postgresql://")
    
    print(f"Connecting to database...")
    
    try:
        conn = psycopg2.connect(database_url, sslmode='require')
        cursor = conn.cursor()
        
        alter_statements = [
            # User membership columns
            "ALTER TABLE users ADD COLUMN IF NOT EXISTS membership_type VARCHAR(50) DEFAULT 'free'",
            "ALTER TABLE users ADD COLUMN IF NOT EXISTS membership_started_at TIMESTAMP",
            "ALTER TABLE users ADD COLUMN IF NOT EXISTS membership_expires_at TIMESTAMP",
            "ALTER TABLE users ADD COLUMN IF NOT EXISTS credits_balance FLOAT DEFAULT 0.0",
            "ALTER TABLE users ADD COLUMN IF NOT EXISTS total_resumes_generated INTEGER DEFAULT 0",
            # Profile extra columns
            "ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS extra_activities JSONB DEFAULT '[]'",
            "ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS leadership JSONB DEFAULT '[]'",
        ]
        
        for stmt in alter_statements:
            try:
                cursor.execute(stmt)
                print(f"✓ Executed: {stmt[:60]}...")
            except Exception as e:
                if "already exists" in str(e).lower() or "duplicate" in str(e).lower():
                    print(f"⚠ Column already exists, skipping...")
                else:
                    print(f"✗ Error: {e}")
                conn.rollback()
                continue
        
        conn.commit()
        cursor.close()
        conn.close()
        
        print("\n✓ Membership columns added successfully!")
        print("You can now restart your server.")
        
    except Exception as e:
        print(f"✗ Database connection error: {e}")


if __name__ == "__main__":
    add_membership_columns()
