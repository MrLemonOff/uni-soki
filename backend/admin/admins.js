const SLOTS = [1, 2, 3, 4, 5];
const USERNAME = /^[a-z0-9_.]{3,20}$/;

const named = (n) => String(process.env[`ADMIN_${n}_USERNAME`] ?? "").trim().toLowerCase();

export function adminAccounts() {
  return SLOTS.map((n) => ({ username: named(n), password: String(process.env[`ADMIN_${n}_PASSWORD`] ?? "") })).filter(
    (a) => USERNAME.test(a.username) && a.password.length >= 8 && a.password.length <= 128,
  );
}

export const isAdminName = (username) => {
  const name = String(username ?? "").trim().toLowerCase();
  return adminAccounts().some((a) => a.username === name);
};

export const isAdmin = (user) => Boolean(user) && user.envAdmin === true && !user.blocked && isAdminName(user.username);
