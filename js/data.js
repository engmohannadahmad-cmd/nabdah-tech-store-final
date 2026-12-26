// بيانات المنتجات المحلية تُستخدم كبديل إذا تعذر الاتصال بالـ API.
export const fallbackProducts = [
 {id:101,title:"هاتف Nova X Pro",category:"هواتف",price:1290,description:"هاتف ذكي بتصميم أنيق وأداء مناسب للاستخدام اليومي.",thumbnail:"https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?auto=format&fit=crop&w=700&q=80",tag:"الأكثر مبيعاً"},
 {id:102,title:"هاتف Galaxy S",category:"هواتف",price:1590,description:"تجربة استخدام سلسة مع كاميرا مميزة وتصميم عصري.",thumbnail:"https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=700&q=80",tag:"جديد"},
 {id:103,title:"سماعة رأس لاسلكية",category:"سماعات",price:220,description:"سماعة مريحة بصوت واضح واتصال لاسلكي.",thumbnail:"https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=700&q=80",tag:"عرض خاص"},
 {id:104,title:"إيربودز Air Mini",category:"إيربودز",price:180,description:"سماعات صغيرة وخفيفة مع علبة شحن عملية.",thumbnail:"https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?auto=format&fit=crop&w=700&q=80",tag:"مميز"},
 {id:105,title:"ساعة ذكية Fit",category:"إكسسوارات",price:260,description:"ساعة ذكية لمتابعة النشاط اليومي والإشعارات.",thumbnail:"https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=700&q=80",tag:"جديد"},
 {id:106,title:"شاحن سريع USB-C",category:"إكسسوارات",price:55,description:"شاحن سريع بحجم صغير مناسب للاستخدام اليومي.",thumbnail:"https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=700&q=80",tag:"عملي"},
 {id:107,title:"سماعة بلوتوث محمولة",category:"سماعات",price:145,description:"مكبر صوت محمول للاستمتاع بالموسيقى.",thumbnail:"https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=700&q=80",tag:"مميز"},
 {id:108,title:"كفر حماية شفاف",category:"إكسسوارات",price:35,description:"حماية يومية للهاتف مع تصميم شفاف وأنيق.",thumbnail:"https://images.unsplash.com/photo-1601593346740-925612772716?auto=format&fit=crop&w=700&q=80",tag:"اقتصادي"},
 {id:109,title:"إيربودز Pro",category:"إيربودز",price:310,description:"سماعات لاسلكية بتصميم مريح وجودة صوت ممتازة.",thumbnail:"https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?auto=format&fit=crop&w=700&q=80",tag:"الأكثر طلباً"},
 {id:110,title:"حامل هاتف مكتبي",category:"إكسسوارات",price:45,description:"حامل ثابت لمشاهدة الفيديو وإجراء المكالمات.",thumbnail:"https://images.unsplash.com/photo-1586953208448-b95a79798f07?auto=format&fit=crop&w=700&q=80",tag:"عملي"},
 {id:111,title:"سماعة ألعاب",category:"سماعات",price:290,description:"سماعة ألعاب مريحة مع ميكروفون وصوت واضح.",thumbnail:"https://images.unsplash.com/photo-1599669454699-248893623440?auto=format&fit=crop&w=700&q=80",tag:"للألعاب"},
 {id:112,title:"هاتف ذكي Lite",category:"هواتف",price:790,description:"خيار عملي يجمع بين التصميم الجميل والسعر المناسب.",thumbnail:"https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=700&q=80",tag:"سعر مناسب"}
];

export async function fetchProducts() {
  try {
    const endpoints = [
      "https://dummyjson.com/products/category/smartphones?limit=8",
      "https://dummyjson.com/products/category/mobile-accessories?limit=8"
    ];
    const responses = await Promise.all(endpoints.map(url => fetch(url)));
    if (responses.some(response => !response.ok)) throw new Error("تعذر جلب المنتجات من الخدمة التجريبية.");
    const payloads = await Promise.all(responses.map(response => response.json()));
    const apiItems = payloads.flatMap(payload => payload.products || []);
    if (!apiItems.length) throw new Error("لم تُرجع الخدمة منتجات.");
    const mapped = apiItems.map((item, index) => {
      const categoryText = `${item.category} ${item.title}`.toLowerCase();
      let category = "إكسسوارات";
      if (categoryText.includes("phone") || categoryText.includes("smartphone")) category = "هواتف";
      else if (categoryText.includes("earbud") || categoryText.includes("airpod")) category = "إيربودز";
      else if (categoryText.includes("headphone") || categoryText.includes("headset")) category = "سماعات";
      return {id: item.id + 1000, title: item.title, category, price: Math.round(item.price * 3.7), description: item.description, thumbnail: item.thumbnail, tag: index % 2 ? "من API" : "منتج مميز"};
    });
    return {products: mapped, source: "api"};
  } catch (error) {
    console.warn("API unavailable; local fallback is used.", error);
    return {products: fallbackProducts, source: "local", error: error.message};
  }
}
