-- migrate:up
ALTER TABLE Files
  ADD COLUMN trashed_at TIMESTAMPTZ;

ALTER TABLE Folders
  ADD COLUMN trashed_at TIMESTAMPTZ;

-- migrate:down
ALTER TABLE Files
  DROP COLUMN trashed_at;

ALTER TABLE Folders
  DROP COLUMN trashed_at;
