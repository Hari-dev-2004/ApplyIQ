"""Script to add job search tables to the database."""
import asyncio
import sys
from sqlalchemy import text
from app.core.database import engine

# Fix for Windows event loop
if sys.platform == "win32":
    asyncio.set_event_loop_policy(asyncio.WindowsSelectorEventLoopPolicy())

async def add_job_tables():
    """Add user_job_roles and scraped_jobs tables."""
    
    async with engine.begin() as conn:
        # Create user_job_roles table
        await conn.execute(text("""
            CREATE TABLE IF NOT EXISTS user_job_roles (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                role_title VARCHAR(255) NOT NULL,
                match_score INTEGER,
                reasoning TEXT,
                keywords JSONB,
                is_active BOOLEAN DEFAULT TRUE,
                created_at TIMESTAMP DEFAULT NOW(),
                updated_at TIMESTAMP DEFAULT NOW()
            );
        """))
        
        await conn.execute(text("""
            CREATE INDEX IF NOT EXISTS idx_user_job_roles_user_id ON user_job_roles(user_id);
        """))
        
        # Create scraped_jobs table
        await conn.execute(text("""
            CREATE TABLE IF NOT EXISTS scraped_jobs (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                title VARCHAR(255) NOT NULL,
                company VARCHAR(255) NOT NULL,
                location VARCHAR(255),
                description TEXT,
                job_url TEXT NOT NULL,
                source VARCHAR(50) DEFAULT 'linkedin',
                external_id VARCHAR(255),
                posted_date VARCHAR(100),
                salary_range VARCHAR(100),
                job_type VARCHAR(50),
                experience_level VARCHAR(50),
                matched_role VARCHAR(255),
                match_score INTEGER,
                is_saved BOOLEAN DEFAULT FALSE,
                is_applied BOOLEAN DEFAULT FALSE,
                created_at TIMESTAMP DEFAULT NOW(),
                updated_at TIMESTAMP DEFAULT NOW()
            );
        """))
        
        await conn.execute(text("""
            CREATE INDEX IF NOT EXISTS idx_scraped_jobs_user_id ON scraped_jobs(user_id);
        """))
        
        print("✓ Job tables created successfully!")

if __name__ == "__main__":
    asyncio.run(add_job_tables())
