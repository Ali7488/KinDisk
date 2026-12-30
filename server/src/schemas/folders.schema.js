import z from "zod";

export const folderMoveSchema = z.object({
  parent_folder_id: z.uuid().nullable(),
});

export const folderCreationSchema = z.object({
  folder_name: z.string().trim().min(1, "Name cannot be empty"),
  parent_folder_id: z.uuid().nullable(),
});
