export const money = value => `${Number(value||0).toLocaleString("en-US")} ₪`;
export const dateLabel = value => value ? new Date(value).toLocaleDateString("ar",{year:"numeric",month:"short",day:"numeric"}) : "—";
export function toast(message,type="success") {
  const box=document.getElementById("toast");
  box.textContent=message; box.dataset.type=type; box.classList.add("show");
  clearTimeout(toast.timer); toast.timer=setTimeout(()=>box.classList.remove("show"),2600);
}
export function escapeHTML(value="") {
  return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]));
}
export function statusClass(status) {
  return ({Pending:"pending",Processing:"processing",Delivered:"delivered",Cancelled:"cancelled"})[status]||"pending";
}
