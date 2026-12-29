-- migrate:up
ALTER TABLE Users RENAME COLUMN quota_override_bytes TO quota_bytes;

-- Users without an override get an even share of what the overrides leave
UPDATE Users
SET quota_bytes = COALESCE((
  SELECT GREATEST(0, FLOOR(
    (total_storage - (SELECT COALESCE(SUM(quota_bytes), 0) FROM Users))
    / (SELECT COUNT(*) FROM Users WHERE quota_bytes IS NULL)
  ))
  FROM Settings
), 0)
WHERE quota_bytes IS NULL;

ALTER TABLE Users ALTER COLUMN quota_bytes SET NOT NULL;

-- migrate:down
ALTER TABLE Users ALTER COLUMN quota_bytes DROP NOT NULL;

ALTER TABLE Users RENAME COLUMN quota_bytes TO quota_override_bytes;
