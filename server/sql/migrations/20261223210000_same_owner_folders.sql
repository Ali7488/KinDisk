-- migrate:up

-- A folder or file must belong to the same user as the folder it sits in.
-- A null parent (top level) is still allowed.
ALTER TABLE Folders
  ADD CONSTRAINT folders_id_owner_unique UNIQUE (folder_id, owned_by);

ALTER TABLE Folders
  DROP CONSTRAINT folders_parent_folder_id_fkey,
  ADD CONSTRAINT folders_parent_same_owner
    FOREIGN KEY (parent_folder_id, owned_by) REFERENCES Folders (folder_id, owned_by);

ALTER TABLE Files
  DROP CONSTRAINT files_folder_id_fkey,
  ADD CONSTRAINT files_folder_same_owner
    FOREIGN KEY (folder_id, owner_id) REFERENCES Folders (folder_id, owned_by);

-- migrate:down

ALTER TABLE Files
  DROP CONSTRAINT files_folder_same_owner,
  ADD CONSTRAINT files_folder_id_fkey
    FOREIGN KEY (folder_id) REFERENCES Folders (folder_id);

ALTER TABLE Folders
  DROP CONSTRAINT folders_parent_same_owner,
  ADD CONSTRAINT folders_parent_folder_id_fkey
    FOREIGN KEY (parent_folder_id) REFERENCES Folders (folder_id);

ALTER TABLE Folders
  DROP CONSTRAINT folders_id_owner_unique;
