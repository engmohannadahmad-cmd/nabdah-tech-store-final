import {fetchProducts} from "./data.js";
import {addCartItem, toggleWishlist, getWishlist} from "./storage.js";
import {currentUser, logoutUser} from "./auth.js";
import {toast, updateHeader, renderProductCard, showProductModal, setupMenu} from "./ui.js";

let products = [];
let category = "الكل";
const grid = document.getElementById("productsGrid");
const loading = document.getElementById("loadingState");
const errorState = document.getElementById("errorState");
const search = document.getElementById("searchInput");
const sort = document.getElementById("sortSelect");

function render() {
  const term = search.value.trim().toLocaleLowerCase("ar");
  let result = products.filter(product => (category === "الكل" || product.category === category) &&
    (`${product.title} ${product.category}`.toLocaleLowerCase("ar").includes(term)));
  if (sort.value === "low") result = [...result].sort((a,b) => a.price - b.price);
  if (sort.value === "high") result = [...result].sort((a,b) => b.price - a.price);
  grid.innerHTML = result.map(product => renderProductCard(product)).join("");
  document.getElementById("noResults").hidden = result.length > 0;
}
function handleProductAction(event) {
  const add = event.target.closest("[data-add]");
  const wish = event.target.closest("[data-wish]");
  const detail = event.target.closest("[data-details]");
  if (add) {
    const product = products.find(item => item.id === Number(add.dataset.add));
    if (product) { addCartItem(product); updateHeader(); toast("تمت إضافة المنتج إلى السلة ✓"); }
  } else if (wish) {
    const product = products.find(item => item.id === Number(wish.dataset.wish));
    if (product) {
      const added = toggleWishlist(product); updateHeader();
      wish.classList.toggle("liked", added); wish.textContent = added ? "♥" : "♡";
      toast(added ? "أُضيف المنتج إلى المفضلة" : "أُزيل المنتج من المفضلة");
    }
  } else if (detail) {
    const product = products.find(item => item.id === Number(detail.dataset.details));
    if (product) showProductModal(product, item => { addCartItem(item); updateHeader(); toast("تمت إضافة المنتج إلى السلة ✓"); });
  }
}

async function init() {
  setupMenu(); updateHeader();
  const user = currentUser();
  if (user) {
    document.getElementById("authLink").hidden = true;
    document.getElementById("userGreeting").hidden = false;
    document.getElementById("userGreeting").textContent = `مرحباً، ${user.name}`;
    document.getElementById("logoutBtn").hidden = false;
  }
  document.getElementById("logoutBtn")?.addEventListener("click", () => { logoutUser(); location.reload(); });
  grid.addEventListener("click", handleProductAction);
  document.getElementById("categoryFilters").addEventListener("click", event => {
    const btn = event.target.closest("[data-category]"); if (!btn) return;
    document.querySelectorAll(".filter-btn").forEach(item => item.classList.remove("active"));
    btn.classList.add("active"); category = btn.dataset.category; render();
  });
  search.addEventListener("input", render); sort.addEventListener("change", render);
  document.getElementById("contactForm").addEventListener("submit", event => {
    event.preventDefault(); document.getElementById("contactMessage").textContent = "تم استلام رسالتك (عرض تجريبي)."; event.target.reset();
  });
  try {
    const result = await fetchProducts(); products = result.products;
    loading.hidden = true;
    if (result.source === "local") {
      errorState.hidden = false;
      errorState.textContent = "تعذر الاتصال بواجهة المنتجات التجريبية؛ تم عرض المنتجات المحلية بدلاً منها.";
    }
    render();
  } catch (error) {
    loading.hidden = true; errorState.hidden = false; errorState.textContent = "حدث خطأ أثناء تحميل المنتجات. حدّث الصفحة للمحاولة مرة أخرى.";
    console.error(error);
  }
}
init();
