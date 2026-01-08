-- Add membership columns to users table
-- Run this SQL in your database to add the new membership fields

ALTER TABLE users 
ADD COLUMN IF NOT EXISTS membership_type VARCHAR(50) DEFAULT 'free' NOT NULL;

ALTER TABLE users 
ADD COLUMN IF NOT EXISTS membership_started_at TIMESTAMP;

ALTER TABLE users 
ADD COLUMN IF NOT EXISTS membership_expires_at TIMESTAMP;

ALTER TABLE users 
ADD COLUMN IF NOT EXISTS credits_balance FLOAT DEFAULT 0.0 NOT NULL;

ALTER TABLE users 
ADD COLUMN IF NOT EXISTS total_resumes_generated INTEGER DEFAULT 0 NOT NULL;

-- Verify the columns were added
SELECT column_name, data_type, column_default 
FROM information_schema.columns 
WHERE table_name = 'users' 
AND column_name IN ('membership_type', 'membership_started_at', 'membership_expires_at', 'credits_balance', 'total_resumes_generated');
