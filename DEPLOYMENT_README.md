# Medical Research App - Deployment Guide

## نظام البحث الوطني لاضطرابات دورة المثيلة

هذا الدليل يشرح كيفية تشغيل التطبيق خارج بيئة Manus.

---

## المتطلبات الأساسية

### 1. البرمجيات المطلوبة
- **Node.js** v22.x أو أحدث
- **pnpm** v9.x أو أحدث
- **MySQL** أو **TiDB** قاعدة بيانات

### 2. المتغيرات البيئية المطلوبة

أنشئ ملف `.env` في المجلد الرئيسي:

```env
# Database
DATABASE_URL=mysql://username:password@host:port/database_name

# JWT Secret (استخدم قيمة عشوائية قوية)
JWT_SECRET=your-super-secret-jwt-key-here-min-32-chars

# OAuth Configuration (إذا كنت تستخدم Manus OAuth)
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://portal.manus.im
VITE_APP_ID=your-app-id

# Owner Information
OWNER_OPEN_ID=owner-open-id
OWNER_NAME=Admin Name

# Built-in APIs (اختياري - للميزات المتقدمة)
BUILT_IN_FORGE_API_URL=https://api.manus.im
BUILT_IN_FORGE_API_KEY=your-api-key
VITE_FRONTEND_FORGE_API_KEY=your-frontend-api-key
VITE_FRONTEND_FORGE_API_URL=https://api.manus.im

# App Configuration
VITE_APP_TITLE=البحث الوطني لاضطرابات دورة المثيلة
VITE_APP_LOGO=/logo.png

# Analytics (اختياري)
VITE_ANALYTICS_WEBSITE_ID=
VITE_ANALYTICS_ENDPOINT=
```

---

## خطوات التشغيل

### 1. تثبيت الحزم
```bash
pnpm install
```

### 2. إعداد قاعدة البيانات
```bash
# إنشاء الجداول
pnpm db:push

# (اختياري) إضافة بيانات تجريبية
node scripts/seed.mjs
```

### 3. تشغيل التطبيق في بيئة التطوير
```bash
pnpm dev
```

التطبيق سيعمل على: `http://localhost:3000`

### 4. بناء التطبيق للإنتاج
```bash
# بناء Frontend + Backend
pnpm build

# تشغيل النسخة المبنية
pnpm start
```

---

## هيكل المشروع

```
medical_research_app/
├── client/                 # Frontend (React + Vite)
│   ├── src/
│   │   ├── pages/         # صفحات التطبيق
│   │   ├── components/    # مكونات قابلة لإعادة الاستخدام
│   │   ├── lib/           # مكتبات مساعدة
│   │   └── App.tsx        # نقطة البداية
│   └── public/            # ملفات ثابتة
├── server/                # Backend (Express + tRPC)
│   ├── routers.ts         # API endpoints
│   ├── db.ts              # دوال قاعدة البيانات
│   └── _core/             # إعدادات النظام
├── drizzle/               # Schema قاعدة البيانات
│   └── schema.ts
└── package.json
```

---

## ملاحظات مهمة

### 1. المصادقة (Authentication)
التطبيق يستخدم **Manus OAuth** افتراضياً. للاستخدام خارج Manus:

**الخيار أ: استخدام OAuth مخصص**
- عدّل `server/_core/oauth.ts`
- استبدل Manus OAuth بنظام OAuth خاص بك

**الخيار ب: استخدام مصادقة بسيطة**
- عدّل `server/_core/context.ts`
- أضف نظام مصادقة بسيط (username/password)

### 2. الميزات المعتمدة على Manus
بعض الميزات تعتمد على خدمات Manus:
- **LLM Integration**: التفسير السريري الذكي
- **Image Generation**: إنشاء الصور
- **Voice Transcription**: تحويل الصوت لنص
- **S3 Storage**: تخزين الملفات

**للاستخدام خارج Manus:**
- استبدل `server/_core/llm.ts` بـ OpenAI API مباشرة
- استبدل `server/storage.ts` بـ AWS S3 أو خدمة تخزين أخرى
- احذف الميزات غير المستخدمة

### 3. قاعدة البيانات
التطبيق يدعم:
- MySQL
- TiDB
- PostgreSQL (بتعديل بسيط في schema)

---

## الأوامر المفيدة

```bash
# تشغيل الاختبارات
pnpm test

# فحص الأخطاء
pnpm lint

# تنسيق الكود
pnpm format

# إعادة بناء قاعدة البيانات
pnpm db:push

# إنشاء migration جديد
pnpm db:generate
```

---

## الدعم الفني

للمساعدة والاستفسارات:
- البريد الإلكتروني: [your-email]
- الهاتف: [your-phone]

---

## الترخيص

هذا المشروع مملوك لوزارة الصحة الليبية - جميع الحقوق محفوظة © 2025
