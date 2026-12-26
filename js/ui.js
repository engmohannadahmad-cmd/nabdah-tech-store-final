import {money, getCart, cartCount, getWishlist} from "./storage.js";
export function toast(message, type = "success") {
  let el = document.getElementById("toast");
  if (!el) { el = document.createElement("div"); el.id = "toast"; el.className = "toast"; document.body.append(el); }
  el.textContent = message; el.dataset.type = type; el.classList.add("show");
  clearTimeout(toast.timer); toast.timer = setTimeout(() => el.classList.remove("show"), 2600);
}
export function updateHeader() {
  const count = document.getElementById("cartCount");
  const wish = document.getElementById("wishCount");
  if (count) count.textContent = cartCount();
  if (wish) wish.textContent = getWishlist().length;
}
export function renderProductCard(product, {showWishlist = true} = {}) {
  const liked = getWishlist().some(item => item.id === product.id);
  return `<article class="product-card">
    <div class="product-image" data-details="${product.id}"><img src="${product.thumbnail}" alt="${escapeHTML(product.title)}" loading="lazy"><span class="tag">${escapeHTML(product.tag || product.category)}</span></div>
    ${showWishlist ? `<button class="wish-btn ${liked ? "liked" : ""}" data-wish="${product.id}" aria-label="إضافة للمفضلة">${liked ? "♥" : "♡"}</button>` : ""}
    <div class="product-info"><h3 data-details="${product.id}">${escapeHTML(product.title)}</h3><p>${escapeHTML(product.category)}</p><div class="product-bottom"><span class="price">${money(product.price)}</span><button class="add-btn" data-add="${product.id}">＋ أضف للسلة</button></div></div>
  </article>`;
}
export function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[char]));
}
export function showProductModal(product, onAdd) {
  document.querySelector(".product-modal-backdrop")?.remove();
  const backdrop = document.createElement("div");
  backdrop.className = "modal-backdrop show product-modal-backdrop";
  backdrop.innerHTML = `<div class="product-modal" role="dialog" aria-modal="true"><button class="close-btn modal-close" aria-label="إغلاق">×</button><img src="${product.thumbnail}" alt="${escapeHTML(product.title)}"><div class="modal-info"><span class="eyebrow">${escapeHTML(product.category)}</span><h2>${escapeHTML(product.title)}</h2><p>${escapeHTML(product.description || "")}</p><strong>${money(product.price)}</strong><button class="primary-btn modal-add">أضف إلى السلة</button></div></div>`;
  document.body.append(backdrop);
  backdrop.querySelector(".modal-close").addEventListener("click", () => backdrop.remove());
  backdrop.addEventListener("click", event => { if (event.target === backdrop) backdrop.remove(); });
  backdrop.querySelector(".modal-add").addEventListener("click", () => { onAdd(product); backdrop.remove(); });
}
export function setupMenu() {
  document.getElementById("menuBtn")?.addEventListener("click", () => document.getElementById("mainNav")?.classList.toggle("open"));
}
