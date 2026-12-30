import z from "zod";

export const folderMoveSchema = z.object({
  parent_folder_id: z.uuid().nullable(),
});
