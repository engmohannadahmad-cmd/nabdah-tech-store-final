# نبضة تك | Nabdah Tech — Task 04

مشروع متجر إلكترونيات تدريبي مطوّر من Task 03 إلى Advanced E-Commerce Application باستخدام HTML5 وCSS3 وJavaScript ES Modules.

## 1) تشغيل المشروع
1. فك ضغط مجلد المشروع.
2. افتح المجلد في VS Code.
3. شغّل الموقع باستخدام إضافة **Live Server** (مهم لتشغيل JavaScript Modules).
4. افتح رابط Live Server، غالباً `http://127.0.0.1:5500`.

> لا تفتح صفحات المشروع بالنقر المزدوج على ملفات HTML؛ استخدم خادماً محلياً مثل Live Server حتى تعمل ES Modules وFetch بصورة صحيحة.

## 2) صفحات المشروع
- `index.html`: الصفحة الرئيسية والمنتجات والبحث والتصنيفات والترتيب.
- `register.html`: إنشاء حساب جديد والتحقق من البيانات.
- `login.html`: تسجيل الدخول.
- `wishlist.html`: قائمة المنتجات المفضلة.
- `checkout.html`: السلة وإتمام الطلب والعنوان وطريقة الدفع التجريبية.

## 3) الوظائف المنفذة
### Authentication
- تسجيل حساب باسم وبريد إلكتروني وكلمة مرور.
- التحقق من البريد وكلمة المرور وتأكيدها.
- منع البريد المكرر ومنع الدخول ببيانات خاطئة.
- حفظ جلسة المستخدم وإظهار اسمه في الصفحة الرئيسية.
- تسجيل الخروج.

### Products
- جلب المنتجات باستخدام Fetch API وAsync/Await من DummyJSON.
- Try/Catch ومعالجة فشل API باستخدام بيانات محلية بديلة.
- البحث والتصفية والتصنيف والترتيب حسب السعر.
- نافذة تفاصيل منتج.
- قائمة مفضلة محفوظة في LocalStorage.

### Cart & Checkout
- إضافة وحذف المنتجات وتعديل الكميات.
- حساب الإجمالي تلقائياً.
- شحن بقيمة 20 شيكل، ومجاني عند مشتريات 500 شيكل أو أكثر.
- كود الخصم التجريبي `NABDAH10` يمنح 10%.
- نموذج بيانات العميل وعنوان التوصيل.
- خيارات دفع تجريبية فقط.
- تأكيد الطلب وحفظ سجل الطلب محلياً.

## 4) بنية الملفات
```text
nabdah-tech-store/
├── index.html
├── login.html
├── register.html
├── wishlist.html
├── checkout.html
├── style.css
├── README.md
└── js/
    ├── app.js
    ├── auth.js
    ├── auth-page.js
    ├── checkout.js
    ├── data.js
    ├── storage.js
    ├── ui.js
    └── wishlist-page.js
```

## 5) التخزين والبيانات
تُحفظ البيانات في LocalStorage باستخدام المفاتيح:
- `nabdah_users`: حسابات المستخدمين التجريبية.
- `nabdah_session`: المستخدم الحالي.
- `nabdah_cart`: محتويات السلة.
- `nabdah_wishlist`: المفضلة.
- `nabdah_orders`: الطلبات التجريبية.

## 6) ملاحظات أمنية مهمة
هذا مشروع Front-End تعليمي فقط. كلمات المرور محفوظة محلياً في LocalStorage كنص عادي، لذلك لا تستخدم كلمات مرور حقيقية. في المشاريع الفعلية يجب استخدام Backend وقاعدة بيانات وتجزئة كلمات المرور (Hashing) وجلسات آمنة. لا توجد بوابة دفع حقيقية ولا إرسال فعلي لنموذج التواصل.

## 7) النشر على GitHub Pages
1. أنشئ Repository جديداً باسم `nabdah-tech-store`.
2. ارفع جميع الملفات والمجلدات مع الحفاظ على مجلد `js`.
3. افتح Settings → Pages.
4. اختر Deploy from a branch ثم `main` و`/(root)`.
5. اضغط Save وانتظر رابط النشر.
6. اختبر تسجيل الحساب والمنتجات والسلة والطلب من رابط GitHub Pages.

## 8) Git commands
```bash
git init
git add .
git commit -m "Complete Task 04 advanced e-commerce features"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/nabdah-tech-store.git
git push -u origin main
```

## 9) بيانات التجربة
- أنشئ حساباً من صفحة Register ثم جرّب تسجيل الخروج والدخول.
- كود الخصم: `NABDAH10`.
- الشحن: 20 شيكل، ومجاني للطلبات التي يبلغ مجموعها 500 شيكل أو أكثر.
