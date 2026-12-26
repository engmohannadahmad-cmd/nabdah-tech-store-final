import {getCart, saveCart, money, cartCount} from "./storage.js";
import {toast, updateHeader, escapeHTML} from "./ui.js";
const cart = getCart();
const layout = document.getElementById("checkoutLayout");
const empty = document.getElementById("checkoutEmpty");
const form = document.getElementById("checkoutForm");
let couponApplied = false;
const SHIPPING_FEE = 20;
const FREE_SHIPPING_FROM = 500;
const COUPON_CODE = "NABDAH10";
const COUPON_RATE = 0.10;

function totals() {
  const subtotal = cart.reduce((sum,item) => sum + item.price * item.quantity, 0);
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FEE;
  const discount = couponApplied ? subtotal * COUPON_RATE : 0;
  return {subtotal,shipping,discount,total:subtotal + shipping - discount};
}
function renderSummary() {
  document.getElementById("orderItems").innerHTML = cart.map(item => `<div class="order-item"><span>${escapeHTML(item.title)} × ${item.quantity}</span><b>${money(item.price * item.quantity)}</b></div>`).join("");
  const t = totals();
  document.getElementById("subtotal").textContent = money(t.subtotal);
  document.getElementById("shipping").textContent = t.shipping ? money(t.shipping) : "مجاناً";
  document.getElementById("discountLine").hidden = !couponApplied;
  document.getElementById("discount").textContent = `− ${money(t.discount)}`;
  document.getElementById("grandTotal").textContent = money(t.total);
}
if (!cart.length) { layout.hidden = true; empty.hidden = false; }
else {
  const user = JSON.parse(localStorage.getItem("nabdah_session") || "null");
  if (user) {
    document.getElementById("customerName").value = user.name || "";
    document.getElementById("customerEmail").value = user.email || "";
  }
  renderSummary();
}
document.getElementById("applyCoupon").addEventListener("click", () => {
  const value = document.getElementById("couponInput").value.trim().toUpperCase();
  const message = document.getElementById("couponMessage");
  if (value === COUPON_CODE) { couponApplied = true; message.textContent = "تم تطبيق خصم 10% بنجاح."; message.style.color = "var(--green)"; }
  else { couponApplied = false; message.textContent = "رمز الخصم غير صحيح."; message.style.color = "#b35b5b"; }
  renderSummary();
});
form.addEventListener("submit", event => {
  event.preventDefault();
  const name = document.getElementById("customerName").value.trim();
  const email = document.getElementById("customerEmail").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const address = document.getElementById("address").value.trim();
  const error = document.getElementById("checkoutError");
  if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || phone.length < 8 || address.length < 8) {
    error.textContent = "يرجى التأكد من الاسم والبريد ورقم الهاتف وعنوان التوصيل."; return;
  }
  const orderNumber = `NT-${Date.now().toString().slice(-7)}`;
  const payment = document.querySelector('input[name="payment"]:checked').value;
  const order = {orderNumber,name,email,phone,address,payment,items:cart,totals:totals(),createdAt:new Date().toISOString()};
  const orders = JSON.parse(localStorage.getItem("nabdah_orders") || "[]");
  orders.push(order); localStorage.setItem("nabdah_orders",JSON.stringify(orders));
  saveCart([]); updateHeader();
  layout.hidden = true;
  const success = document.getElementById("successPanel"); success.hidden = false;
  document.getElementById("successText").textContent = `رقم طلبك ${orderNumber}. شكراً لتسوقك من نبضة تك. تم حفظ الطلب محلياً كتجربة Front-End.`;
});
updateHeader();
