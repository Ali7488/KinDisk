export function initials(account) {
  return account.username.slice(0, 2).toUpperCase();
}
