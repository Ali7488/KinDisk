export const pages = [
  ["/home", "Home", "home"],
  ["/", "My Files", "drive"],
  ["/shared", "Shared", "shared"],
  ["/group-settings", "Group Settings", "admin"],
];
// Trash is a page of its own but sits apart from the main navigation, above Account.
export const trashPage = ["/trash", "Trash", "trash"];
// The fourth entry is the page title, where it differs from the navigation label.
export const accountPage = ["/settings", "Account", "user", "Account Settings"];
export const allPages = [...pages, trashPage, accountPage];
