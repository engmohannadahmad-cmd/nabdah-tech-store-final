const API_BASE = "http://localhost:3000";
const FALLBACK_KEYS = {products:"nabdah_admin_products",orders:"nabdah_admin_orders"};
let apiMode = "api";

function readFallback(resource) {
  const saved = JSON.parse(localStorage.getItem(FALLBACK_KEYS[resource]) || "null");
  if (saved) return saved;
  const seed = JSON.parse(localStorage.getItem(`nabdah_seed_${resource}`) || "null");
  if (seed) return seed;
  return [];
}
function writeFallback(resource, rows) {
  localStorage.setItem(FALLBACK_KEYS[resource], JSON.stringify(rows));
}
async function request(resource, id = "", options = {}) {
  const url = `${API_BASE}/${resource}${id !== "" ? `/${id}` : ""}`;
  const response = await fetch(url, {headers:{"Content-Type":"application/json"}, ...options});
  if (!response.ok) throw new Error(`API ${response.status}: ${response.statusText}`);
  if (response.status === 204) return null;
  return response.json();
}
export async function getAll(resource) {
  try {
    const data = await request(resource);
    apiMode = "api";
    return data;
  } catch (error) {
    apiMode = "local";
    console.warn(`JSON Server unavailable for ${resource}; using local browser data.`, error);
    let localRows = readFallback(resource);
    if (!localRows.length) {
      try {
        const seedResponse = await fetch("../data/db.json");
        if (seedResponse.ok) {
          const seedDatabase = await seedResponse.json();
          localRows = seedDatabase[resource] || [];
          writeFallback(resource, localRows);
        }
      } catch (seedError) {
        console.warn("Could not load bundled seed data.", seedError);
      }
    }
    if (resource === "orders") {
      const checkoutOrders = JSON.parse(localStorage.getItem("nabdah_orders") || "[]");
      const currentIds = new Set(localRows.map(row => String(row.id)));
      const newOrders = checkoutOrders.filter(row => !currentIds.has(String(row.id)));
      localRows = [...newOrders, ...localRows];
    }
    return localRows;
  }
}
export function getApiMode() { return apiMode; }
export async function createRecord(resource, payload) {
  try { const created = await request(resource, "", {method:"POST", body:JSON.stringify(payload)}); apiMode="api"; return created; }
  catch (error) {
    apiMode="local";
    const rows=readFallback(resource);
    const created={...payload,id:payload.id ?? (rows.reduce((m,x)=>Math.max(m,Number(x.id)||0),0)+1)};
    writeFallback(resource,[created,...rows]); return created;
  }
}
export async function updateRecord(resource, id, payload) {
  try { const updated=await request(resource,id,{method:"PATCH",body:JSON.stringify(payload)}); apiMode="api"; return updated; }
  catch (error) {
    apiMode="local";
    const rows=readFallback(resource).map(row=>String(row.id)===String(id)?{...row,...payload}:row);
    writeFallback(resource,rows); return rows.find(row=>String(row.id)===String(id));
  }
}
export async function deleteRecord(resource,id) {
  try { await request(resource,id,{method:"DELETE"}); apiMode="api"; return true; }
  catch (error) {
    apiMode="local";
    writeFallback(resource,readFallback(resource).filter(row=>String(row.id)!==String(id)));
    return true;
  }
}
export async function saveOrder(order) {
  return createRecord("orders", order);
}
