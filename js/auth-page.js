import {registerUser, loginUser, validateEmail, currentUser} from "./auth.js";

const redirectIfLoggedIn = () => { if (currentUser()) location.href = "index.html"; };
redirectIfLoggedIn();

const registerForm = document.getElementById("registerForm");
const loginForm = document.getElementById("loginForm");
const setError = (id, message) => { const el = document.getElementById(id); if (el) el.textContent = message; };

if (registerForm) registerForm.addEventListener("submit", event => {
  event.preventDefault();
  ["nameError","emailError","passwordError","confirmError","formError"].forEach(id => setError(id,""));
  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;
  const confirm = document.getElementById("confirmPassword").value;
  let valid = true;
  if (name.length < 2) { setError("nameError","يرجى إدخال اسم صحيح (حرفان على الأقل)."); valid = false; }
  if (!validateEmail(email)) { setError("emailError","صيغة البريد الإلكتروني غير صحيحة."); valid = false; }
  if (password.length < 6) { setError("passwordError","كلمة المرور يجب أن تكون 6 أحرف على الأقل."); valid = false; }
  if (password !== confirm) { setError("confirmError","كلمتا المرور غير متطابقتين."); valid = false; }
  if (!valid) return;
  try { registerUser({name,email,password}); location.href = "index.html"; }
  catch (error) { setError("formError",error.message); }
});

if (loginForm) loginForm.addEventListener("submit", event => {
  event.preventDefault(); setError("emailError",""); setError("passwordError",""); setError("formError","");
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;
  let valid = true;
  if (!validateEmail(email)) { setError("emailError","أدخل بريداً إلكترونياً صحيحاً."); valid = false; }
  if (!password) { setError("passwordError","يرجى إدخال كلمة المرور."); valid = false; }
  if (!valid) return;
  try { loginUser(email,password); location.href = "index.html"; }
  catch (error) { setError("formError",error.message); }
});
