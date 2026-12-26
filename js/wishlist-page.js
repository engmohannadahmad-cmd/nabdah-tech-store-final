import {getWishlist, toggleWishlist, addCartItem} from "./storage.js";
import {renderProductCard, toast, updateHeader} from "./ui.js";
const grid = document.getElementById("wishlistGrid");
const empty = document.getElementById("wishlistEmpty");
function render() {
  const items = getWishlist();
  empty.hidden = items.length > 0;
  grid.innerHTML = items.map(item => renderProductCard(item)).join("");
}
grid.addEventListener("click", event => {
  const remove = event.target.closest("[data-wish]");
  const add = event.target.closest("[data-add]");
  if (remove) { const product = getWishlist().find(item => item.id === Number(remove.dataset.wish)); if (product) toggleWishlist(product); render(); updateHeader(); toast("تم تحديث المفضلة"); }
  if (add) { const product = getWishlist().find(item => item.id === Number(add.dataset.add)); if (product) { addCartItem(product); updateHeader(); toast("تمت إضافة المنتج إلى السلة"); } }
});
updateHeader(); render();
