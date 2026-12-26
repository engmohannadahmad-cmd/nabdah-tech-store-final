import {read, write} from "./storage.js";
const USERS_KEY = "nabdah_users";
const SESSION_KEY = "nabdah_session";

export function validateEmail(email) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email); }
export function registerUser({name, email, password}) {
  const users = read(USERS_KEY, []);
  const normalizedEmail = email.trim().toLowerCase();
  if (users.some(user => user.email === normalizedEmail)) throw new Error("هذا البريد الإلكتروني مسجل مسبقاً.");
  // Educational front-end only: passwords are stored locally and are NOT secure for production.
  const user = {id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()), name: name.trim(), email: normalizedEmail, password};
  users.push(user); write(USERS_KEY, users);
  const session = {id: user.id, name: user.name, email: user.email};
  write(SESSION_KEY, session);
  return session;
}
export function loginUser(email, password) {
  const users = read(USERS_KEY, []);
  const user = users.find(item => item.email === email.trim().toLowerCase() && item.password === password);
  if (!user) throw new Error("البريد الإلكتروني أو كلمة المرور غير صحيحة.");
  const session = {id: user.id, name: user.name, email: user.email};
  write(SESSION_KEY, session); return session;
}
export function currentUser() { return read(SESSION_KEY, null); }
export function logoutUser() { localStorage.removeItem(SESSION_KEY); }
