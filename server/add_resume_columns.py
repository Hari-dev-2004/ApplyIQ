"""
Script to add new columns to the resumes table.
Run this once to update your database schema.
Uses sync psycopg2 to avoid Windows async issues.
"""
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

import psycopg2

def add_resume_columns():
    """Add new columns to resumes table if they don't exist."""
    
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
            # Resume table new columns
            "ALTER TABLE resumes ADD COLUMN IF NOT EXISTS templates_html JSONB",
            "ALTER TABLE resumes ADD COLUMN IF NOT EXISTS template_used VARCHAR(50) DEFAULT 'professional'",
            "ALTER TABLE resumes ADD COLUMN IF NOT EXISTS keywords_used JSONB",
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
        
        print("\n✓ Resume columns added successfully!")
        print("You can now restart your server.")
        
    except Exception as e:
        print(f"✗ Database connection error: {e}")


if __name__ == "__main__":
    add_resume_columns()
