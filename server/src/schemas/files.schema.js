import z from "zod";

export const fileMoveSchema = z.object({
  folder_id: z.uuid().nullable(),
});

export const fileRenameSchema = z.object({
  file_name: z.string().trim().min(1, "Name cannot be empty"),
});

export const folderRestoreSchema = z
  .object({
    destination_folder_id: z.uuid().nullable().optional(),
  })
  .optional();
