"""
Database Schema Creation Script
Run this script to create all database tables from SQLAlchemy models.
This is the SINGLE source of truth for database schema.

Usage: python create_all_tables.py
"""
import asyncio
import sys
from sqlalchemy import inspect

from app.core.database import engine, Base
# Import all models to register them with Base
from app.models.user import User
from app.models.profile import UserProfile
from app.models.resume import Resume, Application


async def create_tables():
    """Create all tables defined in SQLAlchemy models."""
    print("Creating database tables from SQLAlchemy models...")
    
    async with engine.begin() as conn:
        # Drop all tables (use with caution!)
        # await conn.run_sync(Base.metadata.drop_all)
        
        # Create all tables
        await conn.run_sync(Base.metadata.create_all)
    
    print("✓ All tables created successfully!")
    
    # Show created tables
    async with engine.connect() as conn:
        def get_tables(connection):
            inspector = inspect(connection)
            return inspector.get_table_names()
        
        tables = await conn.run_sync(get_tables)
        print(f"\n✓ Created {len(tables)} tables:")
        for table in sorted(tables):
            print(f"  - {table}")


async def show_schema():
    """Display the schema of all tables."""
    print("\n" + "="*60)
    print("DATABASE SCHEMA")
    print("="*60)
    
    async with engine.connect() as conn:
        def get_schema(connection):
            inspector = inspect(connection)
            schema_info = {}
            
            for table_name in inspector.get_table_names():
                columns = inspector.get_columns(table_name)
                schema_info[table_name] = columns
            
            return schema_info
        
        schema = await conn.run_sync(get_schema)
        
        for table_name, columns in sorted(schema.items()):
            print(f"\n{table_name}:")
            for col in columns:
                nullable = "NULL" if col['nullable'] else "NOT NULL"
                default = f" DEFAULT {col['default']}" if col.get('default') else ""
                print(f"  - {col['name']}: {col['type']} {nullable}{default}")


if __name__ == "__main__":
    # Fix for Windows ProactorEventLoop issue with psycopg
    if sys.platform == 'win32':
        asyncio.set_event_loop_policy(asyncio.WindowsSelectorEventLoopPolicy())
    
    print("="*60)
    print("DATABASE SCHEMA CREATION")
    print("="*60)
    print("\nThis script creates all tables from SQLAlchemy models.")
    print("Models are located in: server/app/models/")
    print("\nWARNING: This will create tables if they don't exist.")
    print("Existing tables will NOT be modified or dropped.")
    print("="*60 + "\n")
    
    asyncio.run(create_tables())
    asyncio.run(show_schema())
    
    print("\n" + "="*60)
    print("✓ Database schema creation completed!")
    print("="*60)
