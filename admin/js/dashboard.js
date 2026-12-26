
import {getAll,getApiMode,createRecord,updateRecord,deleteRecord} from "./api.js";
import {money,dateLabel,toast,escapeHTML,statusClass} from "./helpers.js";

const $=id=>document.getElementById(id);
let products=[],orders=[],productPage=1,orderPage=1,editingId=null;
const PAGE_SIZE=6;
const STATUSES=["Pending","Processing","Delivered","Cancelled"];
const productModal=$("productModal"),orderModal=$("orderModal");

function setApiBadge(){
  $("apiMode").textContent=getApiMode()==="api"?"متصل بـ JSON Server":"وضع محلي احتياطي";
  $("apiMode").className=`api-badge ${getApiMode()==="api"?"online":"offline"}`;
}

function renderStats(){
  $("totalProducts").textContent=products.length;
  $("totalOrders").textContent=orders.length;
  $("totalSales").textContent=money(orders.filter(o=>o.status!=="Cancelled").reduce((s,o)=>s+Number(o.total||0),0));
  $("pendingOrders").textContent=orders.filter(o=>o.status==="Pending").length;
  $("lowStockCount").textContent=products.filter(p=>Number(p.quantity)<5).length;
}

function renderChart(){
  const days=[];
  for(let i=6;i>=0;i--){
    const d=new Date();
    d.setDate(d.getDate()-i);
    const key=d.toISOString().slice(0,10);
    const total=orders.filter(o=>String(o.createdAt||"").slice(0,10)===key&&o.status!=="Cancelled").reduce((s,o)=>s+Number(o.total||0),0);
    days.push({label:d.toLocaleDateString("ar",{weekday:"short"}),total});
  }
  const max=Math.max(...days.map(d=>d.total),1);
  $("salesChart").innerHTML=days.map(d=>`<div class="bar-column"><span class="bar-value">${d.total?Math.round(d.total):0}</span><div class="bar-track"><div class="bar" style="height:${Math.max(4,d.total/max*100)}%"></div></div><small>${d.label}</small></div>`).join("");
}

function renderRecentOrders(){
  const recent=[...orders].sort((a,b)=>new Date(b.createdAt||0)-new Date(a.createdAt||0)).slice(0,5);
  $("recentOrders").innerHTML=recent.length?recent.map(o=>`<tr><td>#${escapeHTML(o.id)}</td><td>${escapeHTML(o.customerName||"عميل")}</td><td>${money(o.total)}</td><td><span class="status ${statusClass(o.status)}">${o.status}</span></td><td>${dateLabel(o.createdAt)}</td></tr>`).join(""):`<tr><td colspan="5" class="empty-cell">لا توجد طلبات بعد.</td></tr>`;
}

function filteredProducts(){
  const term=$("productSearch").value.trim().toLowerCase(),cat=$("productCategory").value,stock=$("stockFilter").value,sort=$("productSort").value;
  let list=products.filter(p=>(p.title||p.name||"").toLowerCase().includes(term)&&(cat==="all"||p.category===cat)&&(stock==="all"||(stock==="low"?Number(p.quantity)<5:stock==="available"?Number(p.quantity)>0:Number(p.quantity)===0)));
  if(sort==="priceAsc")list.sort((a,b)=>a.price-b.price);
  if(sort==="priceDesc")list.sort((a,b)=>b.price-a.price);
  if(sort==="qtyAsc")list.sort((a,b)=>a.quantity-b.quantity);
  if(sort==="qtyDesc")list.sort((a,b)=>b.quantity-a.quantity);
  return list;
}

function renderPagination(target,page,pages,setter){
  $(target).innerHTML=`<button ${page<=1?"disabled":""} data-page="${page-1}">السابق</button><span>صفحة ${page} من ${pages}</span><button ${page>=pages?"disabled":""} data-page="${page+1}">التالي</button>`;
  $(target).querySelectorAll("button").forEach(btn=>btn.addEventListener("click",()=>{
    setter(Number(btn.dataset.page));
    renderProducts();
  }));
}

function renderProducts(){
  const list=filteredProducts(),pages=Math.max(1,Math.ceil(list.length/PAGE_SIZE));
  productPage=Math.min(productPage,pages);
  const pageRows=list.slice((productPage-1)*PAGE_SIZE,productPage*PAGE_SIZE);

  $("productsBody").innerHTML=pageRows.length?pageRows.map(p=>`<tr>
  <td><div class="product-cell"><img src="${escapeHTML(p.thumbnail||p.image||"")}" alt=""><span>${escapeHTML(p.title||p.name)}</span></div></td>
  <td>${escapeHTML(p.category)}</td><td>${money(p.price)}</td><td>${p.quantity}</td>
  <td>${Number(p.quantity)<5?'<span class="stock low">مخزون منخفض</span>':Number(p.quantity)>0?'<span class="stock good">متوفر</span>':'<span class="stock out">نفد</span>'}</td>
  <td class="actions"><button class="table-action edit" data-edit-product="${p.id}" aria-label="تعديل">✎</button><button class="table-action delete" data-delete-product="${p.id}" aria-label="حذف">⌫</button></td></tr>`).join(""):`<tr><td colspan="6" class="empty-cell">لا توجد منتجات تطابق البحث.</td></tr>`;

  renderPagination("productPagination",productPage,pages,p=>productPage=p);
}

function renderOrders(){
  const status=$("orderStatusFilter").value,term=$("orderSearch").value.trim().toLowerCase();
  const list=orders.filter(o=>(status==="all"||o.status===status)&&(`${o.customerName||""} ${o.id}`.toLowerCase().includes(term))).sort((a,b)=>new Date(b.createdAt||0)-new Date(a.createdAt||0));
  const pages=Math.max(1,Math.ceil(list.length/PAGE_SIZE));
  orderPage=Math.min(orderPage,pages);
  const rows=list.slice((orderPage-1)*PAGE_SIZE,orderPage*PAGE_SIZE);

  $("ordersBody").innerHTML=rows.length?rows.map(o=>`<tr><td>#${escapeHTML(o.id)}</td><td>${escapeHTML(o.customerName||"عميل")}</td><td>${money(o.total)}</td><td><span class="status ${statusClass(o.status)}">${o.status}</span></td><td>${dateLabel(o.createdAt)}</td><td><button class="table-action view" data-view-order="${o.id}">تفاصيل</button></td></tr>`).join(""):`<tr><td colspan="6" class="empty-cell">لا توجد طلبات بهذه الحالة.</td></tr>`;

  $("orderPagination").innerHTML=`<button ${orderPage<=1?"disabled":""} id="orderPrev">السابق</button><span>صفحة ${orderPage} من ${pages}</span><button ${orderPage>=pages?"disabled":""} id="orderNext">التالي</button>`;
  $("orderPrev")?.addEventListener("click",()=>{orderPage--;renderOrders()});
  $("orderNext")?.addEventListener("click",()=>{orderPage++;renderOrders()});
}

function renderAll(){
  renderStats();
  renderChart();
  renderRecentOrders();
  renderProducts();
  renderOrders();
  setApiBadge();
}

async function loadData(){
  $("loadingState").hidden=false;
  $("dashboardContent").hidden=true;
  $("errorState").hidden=true;

  try{
    [products,orders]=await Promise.all([getAll("products"),getAll("orders")]);
    localStorage.setItem("nabdah_seed_products",JSON.stringify(products));
    localStorage.setItem("nabdah_seed_orders",JSON.stringify(orders));
    $("loadingState").hidden=true;
    $("dashboardContent").hidden=false;
    renderAll();
    if(getApiMode()==="local")toast("تعذر الوصول إلى JSON Server؛ تعمل اللوحة بوضع التخزين المحلي.","warning");
  }catch(error){
    $("loadingState").hidden=true;
    $("errorState").hidden=false;
    $("errorState").textContent="تعذر تحميل بيانات لوحة التحكم. تحقق من مصدر البيانات ثم أعد المحاولة.";
    console.error(error);
  }
}

function openProductForm(product=null){
  editingId=product?.id??null;
  $("productForm").reset();
  $("productModalTitle").textContent=product?"تعديل المنتج":"إضافة منتج جديد";
  $("productId").value=product?.id??"";
  $("productName").value=product?.title||product?.name||"";
  $("productImage").value=product?.thumbnail||product?.image||"";
  $("productPrice").value=product?.price??"";
  $("productCategoryInput").value=product?.category||"هواتف";
  $("productQuantity").value=product?.quantity??0;
  $("productAvailable").checked=product?.available??true;
  $("productDescription").value=product?.description||"";
  productModal.showModal();
  $("productName").focus();
}

$("productForm").addEventListener("submit",async e=>{
  e.preventDefault();
  const payload={
    title:$("productName").value.trim(),
    thumbnail:$("productImage").value.trim(),
    price:Number($("productPrice").value),
    category:$("productCategoryInput").value,
    quantity:Number($("productQuantity").value),
    available:$("productAvailable").checked,
    description:$("productDescription").value.trim(),
    tag:"من لوحة التحكم"
  };

  if(payload.title.length<2||!Number.isFinite(payload.price)||payload.price<=0||!Number.isInteger(payload.quantity)||payload.quantity<0||!/^https?:\/\/.+/i.test(payload.thumbnail)){
    toast("تحقق من الاسم والصورة والسعر والكمية.","error");
    return;
  }

  try{
    if(editingId!==null)await updateRecord("products",editingId,payload);
    else await createRecord("products",payload);
    productModal.close();
    toast(editingId!==null?"تم تعديل المنتج بنجاح.":"تمت إضافة المنتج بنجاح.");
    await loadData();
  }catch(error){
    toast("لم نتمكن من حفظ المنتج.","error");
    console.error(error);
  }
});

$("productsBody").addEventListener("click",async e=>{
  const edit=e.target.closest("[data-edit-product]");
  const del=e.target.closest("[data-delete-product]");

  if(edit){
    const p=products.find(x=>String(x.id)===edit.dataset.editProduct);
    if(p)openProductForm(p);
  }

  if(del){
    const p=products.find(x=>String(x.id)===del.dataset.deleteProduct);
    if(p&&confirm(`هل أنت متأكد من حذف "${p.title||p.name}"؟`)){
      await deleteRecord("products",p.id);
      toast("تم حذف المنتج.");
      await loadData();
    }
  }
});

function openOrder(order){
  $("orderDetails").innerHTML=`<div class="detail-grid"><p><b>العميل:</b> ${escapeHTML(order.customerName||"—")}</p><p><b>البريد:</b> ${escapeHTML(order.email||"—")}</p><p><b>الهاتف:</b> ${escapeHTML(order.phone||"—")}</p><p><b>العنوان:</b> ${escapeHTML(order.address||"—")}</p><p><b>الدفع:</b> ${escapeHTML(order.payment||"—")}</p><p><b>الإجمالي:</b> ${money(order.total)}</p></div><h4>المنتجات</h4><div class="detail-items">${(order.items||[]).map(i=>`<div>${escapeHTML(i.title||i.name)} × ${i.quantity} <b>${money(i.price*i.quantity)}</b></div>`).join("")||"لا توجد تفاصيل منتجات محفوظة."}</div>`;
  $("orderStatusSelect").value=order.status||"Pending";
  $("saveOrderStatus").dataset.id=order.id;
  orderModal.showModal();
}

$("ordersBody").addEventListener("click",e=>{
  const btn=e.target.closest("[data-view-order]");
  if(btn){
    const order=orders.find(o=>String(o.id)===btn.dataset.viewOrder);
    if(order)openOrder(order);
  }
});

$("saveOrderStatus").addEventListener("click",async()=>{
  const id=$("saveOrderStatus").dataset.id,status=$("orderStatusSelect").value;
  try{
    await updateRecord("orders",id,{status});
    orderModal.close();
    toast("تم تحديث حالة الطلب.");
    await loadData();
  }catch(error){
    toast("تعذر تحديث حالة الطلب.","error");
  }
});

["productSearch","productCategory","stockFilter","productSort"].forEach(id=>$(id).addEventListener(id==="productSearch"?"input":"change",()=>{
  productPage=1;
  renderProducts();
}));

["orderStatusFilter","orderSearch"].forEach(id=>$(id).addEventListener(id==="orderSearch"?"input":"change",()=>{
  orderPage=1;
  renderOrders();
}));

$("globalSearch").addEventListener("input",()=>{
  const value=$("globalSearch").value;
  $("productSearch").value=value;
  $("orderSearch").value=value;
  productPage=1;
  orderPage=1;
  renderProducts();
  renderOrders();
});

$("addProductBtn").addEventListener("click",()=>openProductForm());

$("closeProductModal").addEventListener("click",()=>productModal.close());
$("cancelProduct").addEventListener("click",()=>productModal.close());
$("closeOrderModal").addEventListener("click",()=>orderModal.close());

$("refreshBtn").addEventListener("click",loadData);

$("sidebarToggle").addEventListener("click",()=>document.body.classList.toggle("sidebar-collapsed"));
$("mobileMenu").addEventListener("click",()=>document.body.classList.toggle("sidebar-open"));

$("themeToggle").addEventListener("click",()=>{
  document.body.classList.toggle("dark");
  localStorage.setItem("nabdah_admin_theme",document.body.classList.contains("dark")?"dark":"light");
});

if(localStorage.getItem("nabdah_admin_theme")==="dark")document.body.classList.add("dark");

// تصدير الطلبات CSV
$("exportCsv").addEventListener("click",()=>{
  const header=["Order ID","Customer","Email","Phone","Address","Status","Total","Created At"];
  const rows=orders.map(o=>[o.id,o.customerName,o.email,o.phone,o.address,o.status,o.total,o.createdAt]);
  const csv=[header,...rows].map(row=>row.map(value=>`"${String(value??"").replaceAll('"','""')}"`).join(",")).join("\r\n");
  const blob=new Blob(["\uFEFF"+csv],{type:"text/csv;charset=utf-8"});
  const url=URL.createObjectURL(blob);
  const a=document.createElement("a");
  a.href=url;
  a.download="nabdah-orders.csv";
  a.click();
  URL.revokeObjectURL(url);
});

// تصدير المنتجات CSV - الوظيفة الجديدة
$("exportProductsBtn").addEventListener("click",()=>{
  if(!products.length){
    toast("لا توجد منتجات لتصديرها.","warning");
    return;
  }

  const header=[
    "Product ID",
    "Product Name",
    "Category",
    "Price",
    "Quantity",
    "Available",
    "Description"
  ];

  const rows=products.map(p=>[
    p.id,
    p.title||p.name,
    p.category,
    p.price,
    p.quantity,
    p.available?"Yes":"No",
    p.description
  ]);

  const csv=[header,...rows]
    .map(row=>row.map(value=>`"${String(value??"").replaceAll('"','""')}"`).join(","))
    .join("\r\n");

  const blob=new Blob(["\uFEFF"+csv],{
    type:"text/csv;charset=utf-8"
  });

  const url=URL.createObjectURL(blob);
  const a=document.createElement("a");
  a.href=url;
  a.download="nabdah-products.csv";
  a.click();
  URL.revokeObjectURL(url);

  toast("تم تصدير المنتجات بنجاح.");
});

loadData();
