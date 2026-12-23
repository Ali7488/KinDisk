export const pages = [
  ["/", "My Files", "drive"],
  ["/shared", "Shared", "shared"],
  ["/settings", "Settings", "settings"],
  ["/admin-settings", "Admin Settings", "admin"],
];
// Trash is a page of its own but sits apart from the main navigation, above Account.
export const trashPage = ["/trash", "Trash", "trash"];
export const allPages = [...pages, trashPage];
