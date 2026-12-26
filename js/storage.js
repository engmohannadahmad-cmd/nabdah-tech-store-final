export const read = (key, fallback = []) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
};
export const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));
export const money = value => `${Number(value || 0).toLocaleString("en-US")} ₪`;

export function getCart() { return read("nabdah_cart", []); }
export function saveCart(cart) { write("nabdah_cart", cart); }
export function cartCount(cart = getCart()) { return cart.reduce((sum, item) => sum + item.quantity, 0); }
export function cartSubtotal(cart = getCart(), products = []) {
  return cart.reduce((sum, item) => {
    const product = products.find(product => product.id === item.id);
    return sum + (product ? product.price * item.quantity : item.price * item.quantity);
  }, 0);
}
export function addCartItem(product) {
  const cart = getCart();
  const found = cart.find(item => item.id === product.id);
  if (found) found.quantity += 1;
  else cart.push({id: product.id, title: product.title, price: product.price, thumbnail: product.thumbnail, quantity: 1});
  saveCart(cart);
  return cart;
}
export function updateCartItem(id, change) {
  const cart = getCart().map(item => item.id === id ? {...item, quantity: item.quantity + change} : item).filter(item => item.quantity > 0);
  saveCart(cart); return cart;
}
export function removeCartItem(id) {
  const cart = getCart().filter(item => item.id !== id); saveCart(cart); return cart;
}
export function getWishlist() { return read("nabdah_wishlist", []); }
export function toggleWishlist(product) {
  const list = getWishlist();
  const exists = list.some(item => item.id === product.id);
  const next = exists ? list.filter(item => item.id !== product.id) : [...list, product];
  write("nabdah_wishlist", next);
  return !exists;
}
