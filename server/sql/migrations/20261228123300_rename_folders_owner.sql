-- migrate:up
ALTER TABLE Folders RENAME COLUMN owned_by TO owner_id;

-- migrate:down
ALTER TABLE Folders RENAME COLUMN owner_id TO owned_by;
