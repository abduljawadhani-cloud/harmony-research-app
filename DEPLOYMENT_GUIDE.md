# دليل الاستضافة والنشر - نظام البحث الوطني للاضطرابات دورة المثيلة

**النسخة:** 1.0  
**التاريخ:** ديسمبر 2024  
**المؤلف:** Manus AI

---

## نظرة عامة

هذا الدليل يشرح كيفية استضافة ونشر تطبيق البحث الوطني للاضطرابات دورة المثيلة. التطبيق مبني على منصة **Manus** التي توفر استضافة مدمجة مع جميع الخدمات الضرورية.

---

## الخيار الأول: الاستضافة على Manus (موصى به)

### المميزات

Manus توفر استضافة مدمجة وشاملة تتضمن:

- **استضافة تلقائية**: لا حاجة لإعداد خوادم
- **قاعدة بيانات MySQL/TiDB**: مدمجة ومُدارة بالكامل
- **تخزين S3**: لرفع الصور والملفات
- **نظام مصادقة OAuth**: آمن وجاهز للاستخدام
- **شهادة SSL**: مجانية ومُجددة تلقائياً
- **نطاق فرعي مجاني**: `*.manus.space`
- **دعم النطاقات المخصصة**: يمكنك ربط نطاقك الخاص
- **نسخ احتياطية تلقائية**: لقاعدة البيانات والملفات

### خطوات النشر على Manus

#### 1. الوصول إلى لوحة التحكم

بعد تسجيل الدخول إلى Manus:

1. افتح المشروع `medical_research_app`
2. انتقل إلى **Management UI** من أيقونة الإعدادات في الشات

#### 2. إنشاء نقطة تفتيش (Checkpoint)

قبل النشر، يجب إنشاء نقطة تفتيش:

- في المحادثة، اطلب من Manus إنشاء checkpoint
- أو استخدم الأمر في terminal:
  ```bash
  # سيتم تنفيذه تلقائياً من قبل Manus
  ```

#### 3. النشر

من **Management UI**:

1. انقر على زر **"Publish"** في الأعلى (يظهر بعد إنشاء checkpoint)
2. اختر الإعدادات:
   - **Visibility**: Public (للوصول العام) أو Private (للوصول المحدود)
   - **Domain**: استخدم النطاق المجاني أو اربط نطاقك الخاص
3. انقر على **"Publish"**

#### 4. إعدادات النطاق المخصص (اختياري)

إذا كنت تريد استخدام نطاق خاص (مثل `research.health.gov.ly`):

1. انتقل إلى **Settings** → **Domains**
2. يمكنك:
   - **شراء نطاق جديد**: مباشرة من داخل Manus
   - **ربط نطاق موجود**: أضف سجلات DNS التالية في مزود النطاق:
     ```
     Type: CNAME
     Name: research (أو @ للنطاق الرئيسي)
     Value: [القيمة المعروضة في Manus]
     ```
3. انتظر حتى يتم التحقق من النطاق (قد يستغرق بضع دقائق)

#### 5. إدارة المتغيرات البيئية (Secrets)

من **Settings** → **Secrets**:

- **عرض**: يمكنك رؤية جميع المتغيرات البيئية
- **تعديل**: انقر على أي متغير لتعديله
- **حذف**: احذف المتغيرات غير المستخدمة

> **ملاحظة:** المتغيرات الأساسية (DATABASE_URL, JWT_SECRET, إلخ) مُعدة تلقائياً ولا تحتاج لتعديل.

#### 6. مراقبة الأداء

من **Dashboard**:

- **حالة الخادم**: تحقق من أن الخادم يعمل
- **الإحصائيات**: عدد الزوار (UV/PV)
- **السجلات**: راجع سجلات الأخطاء إن وجدت

---

## الخيار الثاني: الاستضافة الذاتية (Self-Hosting)

إذا كنت تفضل استضافة التطبيق على خوادمك الخاصة:

### المتطلبات

- **Node.js**: الإصدار 22.13.0 أو أحدث
- **قاعدة بيانات MySQL**: الإصدار 8.0 أو أحدث (أو TiDB)
- **خادم S3**: AWS S3 أو بديل متوافق (MinIO, DigitalOcean Spaces)
- **خادم Linux**: Ubuntu 22.04 أو أحدث (موصى به)

### خطوات الاستضافة الذاتية

#### 1. تحميل الكود المصدري

من **Management UI** → **Code**:

1. انقر على **"Download All Files"**
2. استخرج الملفات على خادمك:
   ```bash
   unzip medical_research_app.zip
   cd medical_research_app
   ```

#### 2. تثبيت الاعتماديات

```bash
# تثبيت pnpm إذا لم يكن مثبتاً
npm install -g pnpm

# تثبيت الاعتماديات
pnpm install
```

#### 3. إعداد قاعدة البيانات

أنشئ قاعدة بيانات MySQL جديدة:

```sql
CREATE DATABASE medical_research CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'medapp'@'localhost' IDENTIFIED BY 'your_secure_password';
GRANT ALL PRIVILEGES ON medical_research.* TO 'medapp'@'localhost';
FLUSH PRIVILEGES;
```

#### 4. إعداد المتغيرات البيئية

أنشئ ملف `.env` في جذر المشروع:

```bash
# Database
DATABASE_URL=mysql://medapp:your_secure_password@localhost:3306/medical_research

# JWT Secret (استخدم قيمة عشوائية قوية)
JWT_SECRET=your_very_long_random_secret_here_at_least_32_characters

# OAuth (ستحتاج لإعداد OAuth provider)
OAUTH_SERVER_URL=https://your-oauth-server.com
VITE_OAUTH_PORTAL_URL=https://your-oauth-portal.com
VITE_APP_ID=your_app_id

# Owner Info
OWNER_OPEN_ID=admin_user_id
OWNER_NAME=Administrator

# S3 Storage (AWS أو بديل)
S3_ENDPOINT=https://s3.amazonaws.com
S3_REGION=us-east-1
S3_BUCKET=medical-research-files
S3_ACCESS_KEY=your_access_key
S3_SECRET_KEY=your_secret_key

# LLM API (للتفسير السريري الذكي)
BUILT_IN_FORGE_API_URL=https://api.openai.com/v1
BUILT_IN_FORGE_API_KEY=your_openai_api_key

# Frontend
VITE_FRONTEND_FORGE_API_KEY=your_frontend_api_key
VITE_FRONTEND_FORGE_API_URL=https://your-api-url.com

# Analytics (اختياري)
VITE_ANALYTICS_ENDPOINT=https://your-analytics.com
VITE_ANALYTICS_WEBSITE_ID=your_website_id

# App Branding
VITE_APP_TITLE=البحث الوطني للاضطرابات دورة المثيلة
VITE_APP_LOGO=/logo.png
```

#### 5. تطبيق هيكل قاعدة البيانات

```bash
pnpm db:push
```

#### 6. بناء التطبيق

```bash
pnpm build
```

#### 7. تشغيل التطبيق

للتطوير:
```bash
pnpm dev
```

للإنتاج (باستخدام PM2):
```bash
# تثبيت PM2
npm install -g pm2

# تشغيل التطبيق
pm2 start server/_core/index.ts --name medical-research --interpreter tsx

# حفظ التكوين
pm2 save

# إعداد بدء تلقائي عند إعادة التشغيل
pm2 startup
```

#### 8. إعداد Nginx (Reverse Proxy)

أنشئ ملف تكوين Nginx:

```nginx
server {
    listen 80;
    server_name research.health.gov.ly;

    # إعادة توجيه HTTP إلى HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name research.health.gov.ly;

    # شهادة SSL
    ssl_certificate /etc/letsencrypt/live/research.health.gov.ly/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/research.health.gov.ly/privkey.pem;

    # إعدادات SSL
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;

    # Proxy إلى Node.js
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # حد أقصى لحجم الملفات المرفوعة
    client_max_body_size 20M;
}
```

فعّل التكوين:
```bash
sudo ln -s /etc/nginx/sites-available/medical-research /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

#### 9. الحصول على شهادة SSL

باستخدام Let's Encrypt:

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d research.health.gov.ly
```

---

## إدارة قاعدة البيانات

### الوصول إلى قاعدة البيانات

#### على Manus:
من **Management UI** → **Database**:
- واجهة CRUD كاملة
- معلومات الاتصال في الإعدادات (أسفل اليسار)
- تذكر تفعيل SSL عند الاتصال من أدوات خارجية

#### على الاستضافة الذاتية:
```bash
mysql -u medapp -p medical_research
```

### النسخ الاحتياطي

#### على Manus:
- نسخ احتياطية تلقائية يومية
- يمكنك الرجوع إلى أي checkpoint سابق

#### على الاستضافة الذاتية:
```bash
# نسخ احتياطي
mysqldump -u medapp -p medical_research > backup_$(date +%Y%m%d).sql

# استعادة
mysql -u medapp -p medical_research < backup_20241226.sql
```

---

## الأمان

### أفضل الممارسات

1. **كلمات مرور قوية**: استخدم كلمات مرور معقدة لقاعدة البيانات
2. **تحديثات منتظمة**: حدّث الاعتماديات بانتظام
3. **جدار ناري**: فعّل جدار ناري على الخادم
4. **SSL/TLS**: استخدم HTTPS دائماً
5. **النسخ الاحتياطي**: نسخ احتياطية يومية
6. **مراقبة السجلات**: راجع سجلات الأخطاء بانتظام
7. **تقييد الوصول**: حدد من يمكنه الوصول للإدارة

### تأمين المتغيرات البيئية

- لا تشارك ملف `.env` أبداً
- لا ترفع `.env` إلى Git
- استخدم خدمات إدارة الأسرار (Secrets Management) في الإنتاج

---

## الصيانة

### المراقبة

راقب:
- **استخدام CPU والذاكرة**
- **مساحة القرص**
- **سجلات الأخطاء**
- **أوقات الاستجابة**

### التحديثات

```bash
# تحديث الاعتماديات
pnpm update

# اختبار
pnpm test

# إعادة البناء
pnpm build

# إعادة تشغيل
pm2 restart medical-research
```

---

## استكشاف الأخطاء

### المشكلة: التطبيق لا يعمل

**الحل:**
```bash
# تحقق من السجلات
pm2 logs medical-research

# تحقق من حالة العملية
pm2 status

# أعد التشغيل
pm2 restart medical-research
```

### المشكلة: خطأ في الاتصال بقاعدة البيانات

**الحل:**
- تحقق من `DATABASE_URL` في `.env`
- تأكد من تشغيل MySQL
- تحقق من صلاحيات المستخدم

### المشكلة: الصور لا ترفع

**الحل:**
- تحقق من إعدادات S3
- تأكد من صحة `S3_ACCESS_KEY` و `S3_SECRET_KEY`
- تحقق من حجم الملف (أقل من 16MB)

---

## الدعم

للحصول على مساعدة إضافية:

- **Manus Support**: https://help.manus.im
- **التوثيق الفني**: راجع ملفات README في المشروع
- **المجتمع**: انضم إلى مجتمع Manus على Discord

---

## الخلاصة

**للاستضافة السريعة والسهلة:** استخدم Manus (الخيار الأول)

**للتحكم الكامل:** استخدم الاستضافة الذاتية (الخيار الثاني)

كلا الخيارين يوفران نفس الميزات والأداء. اختر ما يناسب احتياجاتك وإمكانياتك التقنية.

---

*تم إعداد هذا الدليل بواسطة Manus AI - ديسمبر 2024*
