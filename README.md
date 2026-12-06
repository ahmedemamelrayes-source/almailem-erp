# Almailem ERP — تصميم قاعدة البيانات (مشروع Supabase جديد)

## طريقة التشغيل (على مشروع Supabase جديد وفاضي فقط)
شغّل الملفات بالترتيب في SQL Editor، سطر سطر لو المحرر بوّظ التنسيق:
01_core ← 02_business ← 03_inventory ← 04a ← 04b ← 04c ← 04d ← 04e ← 05_views ← 99_tests (كل ملف لوحده)
نتيجة 99_tests المتوقعة: `PASS`. أي خطأ يظهر ابعتلي لقطته.
مشروعك القديم (almailam-accounts) ما بيتلمسش خالص.

## المبدأ الأساسي: العزل بين الشركات
- كل جدول تشغيلي فيه `company_id`، وكل الجداول المرتبطة ببعضها مربوطة بمفتاح مركّب (company_id + id)، فمستحيل سجل في شركة يشاور على سجل في شركة تانية.
- كل جدول عليه RLS، والدالة `has_perm(شركة, وحدة, إجراء)` هي المرجع الوحيد للصلاحية.
- الشركة الموقوفة (status = suspended) تفقد كل الصلاحيات تلقائياً.

## الصلاحيات
- 17 وحدة: projects, parties, categories, accounts, expenses, income, contracts, extracts, boq, budgets, purchases, inventory, letters, reports, settings, members, audit.
- 6 إجراءات: view, create, edit, delete, approve, export.
- 7 أدوار جاهزة: مالك، مدير، محاسب، مدير مشروع، أمين مخزن، موظف، مشاهد.
- لكل مستخدم `grants` (إضافات) و`revokes` (سحب) فوق دوره، والسحب أقوى.
- الشركة تقدر تعمل أدوار مخصصة.
- حماية: المستخدم ما يعدّلش صلاحياته بنفسه، وغير المالك ما يعيّنش مالك، والشركة لازم يفضل فيها مالك واحد.
- الحذف soft (deleted_at) ويتطلب صلاحية delete، واعتماد المعاملات والمستخلصات يتطلب approve.

## الجداول
| المجموعة | الجداول |
|---|---|
| المنصة | currencies, plans, subscriptions, platform_admins |
| الشركات والناس | companies, profiles, company_members, roles, invitations, company_settings, tax_rates |
| البيانات الأساسية | parties (عملاء/موردين/مقاولين)، projects, categories (مواد بناء، رواتب، أدوات صحي...)، cash_accounts |
| المالية | transactions (مصروف/إيراد/متوقع بعملة وسعر صرف وضريبة)، budget_lines |
| المقاولات | contracts, extracts (مستخلصات) + extract_lines, boq_divisions, boq_items |
| المشتريات والمخازن | purchase_orders + po_lines, goods_receipts + grn_lines, items, warehouses, stock_movements |
| أخرى | letters, attachments (فواتير وملفات), audit_log, doc_sequences |

## ربط الحركة (اللي اشتغلنا عليه في النسخة القديمة)
المصروف في `transactions` بيتربط بـ: مقاول (contract_id)، مستخلص (extract_id)، تصنيف (category_id: مواد بناء، أدوات صحي، راتب حارس، وأي تصنيف جديد، وممكن يتحدد لمشروع بعينه)، مشروع، مورد. إجماليات المقاول والمواد بتتحسب في قاعدة البيانات نفسها، مش في المتصفح.

## الـ Views الجاهزة للتقارير (بتحترم الصلاحيات)
v_contract_summary, v_project_financials (ميزانية، فعلي، ربح، هامش)، v_budget_vs_actual, v_monthly_summary, v_stock_balance.

## دوال جاهزة (RPC)
create_company, invite_member, accept_invitations, next_number (ترقيم المستندات)، recalc_extract, recalc_po, post_grn.

## الدول المدعومة افتراضياً
الكويت (KWD، 3 خانات، بدون ضريبة)، مصر (EGP، 14%)، السعودية (SAR، 15%)، الإمارات (AED، 5%)، قطر، البحرين (10%)، عمان (5%).

## ما لم يُنفّذ بعد (مراحل لاحقة)
- ربط الاشتراك بحدود الخطة (عدد مستخدمين/مشاريع) وبوابة الدفع.
- دورة اعتماد متعددة المستويات للمشتريات.
- نقل بيانات مكتبك القديمة (سكريبت استيراد من النسخة الاحتياطية).
- كل الواجهة.

## تنبيه صريح
مفيش Postgres عندي أشغّل عليه الملفات، فالفحص اللي عملته توازن أقواس وبنية فقط. التشغيل الفعلي على مشروعك الجديد هو الاختبار الحقيقي، وأي خطأ بيظهر هناك أصلّحه فوراً. وبما إن المشروع فاضي فمفيش أي خطر.
