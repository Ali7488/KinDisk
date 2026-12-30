import z from "zod";
import { name } from "./name.schema.js";

export const fileMoveSchema = z.object({
  folder_id: z.uuid().nullable(),
});

export const fileRenameSchema = z.object({
  file_name: name,
});

export const fileRestoreSchema = z
  .object({
    destination_folder_id: z.uuid().nullable().optional(),
  })
  .optional();
