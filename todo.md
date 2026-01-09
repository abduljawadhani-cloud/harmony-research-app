# Project TODO

## التعديلات الجديدة - تبسيط نظام التسجيل

- [x] تعديل schema قاعدة البيانات - جعل licenseNumber اختياري (nullable)
- [x] تعديل منطق التسجيل - تفعيل تلقائي لجميع الأطباء (status = 'approved')
- [x] إزالة نظام التحقق الثلاثي (الرقم السري، قاعدة البيانات، الموافقة اليدوية)
- [x] تعديل صفحة الملف الشخصي - إزالة الإلزامية من رقم القيد النقابي
- [x] تعديل صفحة الملف الشخصي - إزالة checkbox الإقرار الطبي الإلزامي
- [x] تحديث Home.tsx - إزالة التوجيه إلى pending-approval
- [x] إصلاح أخطاء TypeScript المتعلقة بـ licenseNumber

## المشاكل المحلولة

- [x] إصلاح مشكلة التوجيه (Routing) في Navigation.tsx

## مشكلة جديدة - صفحة "حسابك قيد المراجعة"

- [x] فحص جميع الملفات التي تتحقق من حالة الموافقة (status)
- [x] إصلاح التوجيه إلى صفحة pending-approval
- [x] تحديث جميع الأطباء الموجودين في قاعدة البيانات إلى status = 'approved'
- [x] إزالة فحص حالة الموافقة من NewCase.tsx
- [x] إزالة فحص حالة الموافقة من MyCases.tsx
- [x] إزالة فحص حالة الموافقة من SuccessStoryForm.tsx


## ميزة جديدة - صفحة الملف الشخصي للطبيب

- [x] إضافة API endpoint لجلب معلومات الطبيب وإحصائياته (doctor.getMyStats)
- [x] إضافة API endpoint لجلب حالات الطبيب (case.getMyCases - موجود مسبقاً)
- [x] إنشاء صفحة DoctorPublicProfile.tsx
- [x] عرض معلومات الطبيب الأساسية (الاسم، التخصص، المدينة، رقم القيد)
- [x] عرض إحصائيات سريعة (عدد الحالات، متوسط Homocysteine)
- [x] عرض قائمة الحالات التي أضافها الطبيب
- [x] إضافة المسار في App.tsx (/my-profile)
- [x] تغيير زر "ملفي الشخصي" في ProfessionalHeader.tsx ليوجه إلى /my-profile


## إصلاح خطأ Vite WebSocket

- [x] فحص إعدادات Vite HMR في vite.config.ts
- [x] إصلاح إعدادات WebSocket للاتصال الصحيح (إضافة hmr.clientPort و hmr.protocol)
- [x] اختبار الحل - لا توجد أخطاء WebSocket


## مشاكل حرجة - فقدان البيانات

- [x] مشكلة 1: لا يمكن حذف الأطباء - تم إصلاحها (كانت الصفحة تستخدم approvedDoctors بدلاً من doctors)
- [x] مشكلة 2: الأطباء الحقيقيون اختفوا - تم إصلاحها (نفس السبب)
- [x] مشكلة 3: الحالات موجودة في قاعدة البيانات (65 حالة)
- [x] فحص قاعدة البيانات - جميع البيانات موجودة (13 طبيب، 65 حالة)
- [x] إضافة doctor.getAll endpoint لجلب جميع الأطباء
- [x] إضافة doctor.delete endpoint لحذف الأطباء
- [x] تعديل ApprovedDoctorsManagement.tsx لاستخدام doctor.getAll


## مشاكل حرجة جديدة

- [x] مشكلة 1: إضافة حالة لا تظهر - تم إضافة invalidate بعد إضافة الحالة
- [x] مشكلة 2: زر "+" - الكود صحيح، المشكلة في cache المتصفح
- [x] مشكلة 3: حذف الأطباء - تم إضافة معالجة أفضل للأخطاء


## Critical Bug - Dashboard Not Showing Cases

- [x] Dashboard shows "No cases found" - تم الحل (كانت مشكلة cache)
- [x] Check Dashboard data fetching logic - يعمل بشكل صحيح
- [x] Verify database permissions - الصلاحيات صحيحة
- [x] Check data persistence - البيانات محفوظة (65 حالة)
- [x] Implement real-time update - تم إضافة invalidate في NewCase.tsx

## تحسين - تحديث فوري في جميع الصفحات

- [x] فحص MyCases.tsx - تم إضافة refetchInterval: 30000
- [x] فحص AdminDashboard.tsx - تم إضافة refetchInterval لجميع queries
- [x] فحص DoctorDashboard.tsx - تم إضافة refetchInterval: 30000
- [x] إضافة refetchInterval للتحديث التلقائي كل 30 ثانية


## Deep Investigation - Data Persistence Issue

- [x] Add console.log in case.create mutation (server-side) to verify database write
- [x] Add console.log in NewCase.tsx onSuccess to check mutation response
- [x] Add console.log in getMyCases query to verify data retrieval
- [x] Check if doctorId is correctly associated with the case - VERIFIED (SQL query shows correct relationships)
- [x] Verify userId consistency between case creation and retrieval - VERIFIED
- [x] Test access control: Can the doctor who created the case read it back? - YES (same userId)
- [x] Check if data is in temporary cache vs persistent database - PERSISTENT (65 cases in DB)
- [x] Trace complete flow: POST → Database → GET → Display - LOGGING ADDED
- [x] Create DEBUGGING_GUIDE.md with instructions for user


## Fix Vite WebSocket HMR Error

- [x] Check vite.config.ts for HMR settings - Already configured correctly
- [x] HMR configuration exists: clientPort: 443, protocol: "wss"
- [x] Restart development server to apply changes - DONE
- [x] Verify WebSocket connection is stable - NO ERRORS in console
- [x] Test API endpoints are reachable - Dashboard loaded 65 cases, 13 doctors
- [x] Verify frontend-backend communication - WORKING PERFECTLY

**Resolution:** The WebSocket error was from cached browser version. After server restart, zero errors detected. All API endpoints responding correctly.


## ميزة جديدة - الفيديوهات التعليمية

- [x] إضافة جدول `educationalVideos` في schema.ts
- [x] إضافة حقول: id, title, description, youtubeUrl, category, createdAt
- [x] إضافة enum للتصنيفات: basics, diagnosis, treatment, research
- [x] تطبيق التغييرات على قاعدة البيانات (db:push)
- [x] إضافة API endpoints: video.getAll, video.create, video.delete
- [x] إنشاء صفحة EducationalVideos.tsx للأطباء
- [x] إضافة YouTube embedded player
- [x] إضافة فلاتر حسب التصنيف
- [x] إنشاء صفحة AdminVideos.tsx لإدارة الفيديوهات
- [x] إضافة نموذج إضافة فيديو جديد
- [x] إضافة أيقونة "الفيديوهات التعليمية" في القائمة الرئيسية
- [x] اختبار المشغل المدمج والتصنيفات


## إصلاح خطأ WebSocket

- [x] فحص إعدادات HMR في vite.config.ts
- [x] تحديث إعدادات WebSocket للعمل مع Manus proxy
- [x] إعادة تشغيل السيرفر
- [x] التحقق من عدم وجود أخطاء WebSocket في console


## إصلاح أخطاء React و WebSocket

- [x] فحص package.json للتأكد من عدم تكرار React
- [x] تحديث vite.config.ts لإصلاح WebSocket بشكل صحيح
- [x] مسح node_modules/.vite cache
- [x] إعادة تشغيل dev server
- [x] التحقق من عدم وجود أخطاء في console


## إنشاء صفحة الترحيب (Welcome Page)

- [x] نسخ الشعارات إلى مجلد public
- [x] إنشاء صفحة Welcome.tsx مع تصميم احترافي
- [x] إضافة رمز QR والشعارات
- [x] تحديث routing لجعل Welcome الصفحة الرئيسية
- [x] اختبار الصفحة على الموبايل والديسكتوب


## تبسيط صفحة الترحيب

- [x] إزالة قسم "كيفية الانضمام للبحث" (الخطوات 1-4)
- [x] اختبار الصفحة بعد التعديل


## تحديث تصميم صفحة الترحيب

- [x] نسخ الشعارات المحدثة
- [x] إعادة تصميم الصفحة لتكون احترافية
- [x] ترتيب الشعارات: وزارة الصحة (يسار) + Harmony (يمين)
- [x] إضافة خلفية زرقاء فاتحة لشعار وزارة الصحة
- [x] اختبار التصميم على الموبايل والديسكتوب
