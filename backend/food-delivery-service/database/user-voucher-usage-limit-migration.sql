

ALTER TABLE user_vouchers 
ADD COLUMN IF NOT EXISTS usage_limit INT NULL,
ADD COLUMN IF NOT EXISTS usage_count INT DEFAULT 0;

-- Update existing records to have usage_count = 0 if null
UPDATE user_vouchers SET usage_count = 0 WHERE usage_count IS NULL;

-- Add comment to columns
COMMENT ON COLUMN user_vouchers.usage_limit IS 'Custom usage limit for this user (null = no limit)';
COMMENT ON COLUMN user_vouchers.usage_count IS 'Number of times this user has used this voucher';

