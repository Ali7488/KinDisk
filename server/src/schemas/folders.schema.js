import z from "zod";
import { name } from "./name.schema.js";

export const folderMoveSchema = z.object({
  parent_folder_id: z.uuid().nullable(),
});

export const folderCreationSchema = z.object({
  folder_name: name,
  parent_folder_id: z.uuid().nullable(),
});

export const folderRenameSchema = z.object({
  folder_name: name,
});

export const folderRestoreSchema = z
  .object({
    destination_folder_id: z.uuid().nullable().optional(),
  })
  .optional();
