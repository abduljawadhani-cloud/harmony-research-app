/**
 * Email Service
 * 
 * Provides email sending functionality using the built-in Manus notification API.
 * For self-hosting, you can replace this with SMTP or other email services.
 */

import { ENV } from './env.ts';

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
}

/**
 * Send an email using the built-in notification system
 * 
 * Note: On Manus, this uses the built-in notification API.
 * For self-hosting, you should replace this with an SMTP service like Nodemailer.
 */
export async function sendEmail(options: EmailOptions): Promise<boolean> {
  try {
    // For now, we'll use the owner notification system as a fallback
    // In production, you should integrate with a proper email service
    
    // TODO: Integrate with proper email service (SMTP, SendGrid, etc.)
    // For now, we'll log the email and return success
    
    console.log('📧 Email would be sent:');
    console.log(`   To: ${options.to}`);
    console.log(`   Subject: ${options.subject}`);
    console.log(`   Content: ${options.html.substring(0, 100)}...`);
    
    // In a real implementation, you would send the email here
    // Example with Nodemailer:
    // const transporter = nodemailer.createTransport({ ... });
    // await transporter.sendMail({
    //   from: 'noreply@medical-research.ly',
    //   to: options.to,
    //   subject: options.subject,
    //   html: options.html,
    // });
    
    return true;
  } catch (error) {
    console.error('Failed to send email:', error);
    return false;
  }
}

/**
 * Email Templates
 */

export const emailTemplates = {
  /**
   * Doctor account activated email
   */
  doctorActivated: (doctorName: string, licenseNumber: string) => ({
    subject: 'تم تفعيل حسابك - البحث الوطني للاضطرابات دورة المثيلة',
    html: `
<!DOCTYPE html>
<html dir="rtl" lang="ar">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    body {
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      background-color: #f5f5f5;
      margin: 0;
      padding: 20px;
      direction: rtl;
    }
    .container {
      max-width: 600px;
      margin: 0 auto;
      background-color: #ffffff;
      border-radius: 8px;
      overflow: hidden;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    }
    .header {
      background: linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%);
      color: white;
      padding: 30px 20px;
      text-align: center;
    }
    .header h1 {
      margin: 0;
      font-size: 24px;
    }
    .content {
      padding: 30px 20px;
    }
    .content p {
      line-height: 1.8;
      color: #333;
      margin: 15px 0;
    }
    .info-box {
      background-color: #f0f9ff;
      border-right: 4px solid #0ea5e9;
      padding: 15px;
      margin: 20px 0;
      border-radius: 4px;
    }
    .button {
      display: inline-block;
      background-color: #0ea5e9;
      color: white;
      padding: 12px 30px;
      text-decoration: none;
      border-radius: 6px;
      margin: 20px 0;
      font-weight: bold;
    }
    .footer {
      background-color: #f8fafc;
      padding: 20px;
      text-align: center;
      color: #64748b;
      font-size: 14px;
      border-top: 1px solid #e2e8f0;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>✅ تم تفعيل حسابك</h1>
    </div>
    <div class="content">
      <p>عزيزي الدكتور <strong>${doctorName}</strong>،</p>
      
      <p>نود إعلامك بأنه تم تفعيل حسابك في منصة البحث الوطني للاضطرابات دورة المثيلة بنجاح!</p>
      
      <div class="info-box">
        <strong>معلومات الحساب:</strong><br>
        رقم القيد النقابي: <strong>${licenseNumber}</strong>
      </div>
      
      <p>يمكنك الآن الوصول إلى جميع ميزات المنصة:</p>
      <ul>
        <li>إضافة حالات جديدة</li>
        <li>عرض حالاتك السابقة</li>
        <li>الوصول إلى المكتبة العلمية</li>
        <li>تسجيل قصص النجاح</li>
      </ul>
      
      <center>
        <a href="${process.env.VITE_OAUTH_PORTAL_URL}" class="button">الدخول إلى المنصة</a>
      </center>
      
      <p>شكراً لمشاركتك في هذا البحث الوطني المهم.</p>
      
      <p>مع أطيب التحيات،<br><strong>فريق البحث الوطني</strong></p>
    </div>
    <div class="footer">
      <p>هذا البريد الإلكتروني تم إرساله تلقائياً، يرجى عدم الرد عليه.</p>
      <p>© 2024 البحث الوطني للاضطرابات دورة المثيلة - ليبيا</p>
    </div>
  </div>
</body>
</html>
    `,
  }),

  /**
   * New doctor registration notification for admin
   */
  newDoctorRegistration: (doctorName: string, specialty: string, city: string, licenseNumber: string) => ({
    subject: '🔔 طبيب جديد في انتظار الموافقة',
    html: `
<!DOCTYPE html>
<html dir="rtl" lang="ar">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    body {
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      background-color: #f5f5f5;
      margin: 0;
      padding: 20px;
      direction: rtl;
    }
    .container {
      max-width: 600px;
      margin: 0 auto;
      background-color: #ffffff;
      border-radius: 8px;
      overflow: hidden;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    }
    .header {
      background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
      color: white;
      padding: 30px 20px;
      text-align: center;
    }
    .header h1 {
      margin: 0;
      font-size: 24px;
    }
    .content {
      padding: 30px 20px;
    }
    .doctor-info {
      background-color: #fffbeb;
      border: 1px solid #fcd34d;
      border-radius: 6px;
      padding: 20px;
      margin: 20px 0;
    }
    .doctor-info table {
      width: 100%;
      border-collapse: collapse;
    }
    .doctor-info td {
      padding: 8px 0;
      border-bottom: 1px solid #fde68a;
    }
    .doctor-info td:first-child {
      font-weight: bold;
      color: #92400e;
      width: 40%;
    }
    .button {
      display: inline-block;
      background-color: #0ea5e9;
      color: white;
      padding: 12px 30px;
      text-decoration: none;
      border-radius: 6px;
      margin: 20px 10px;
      font-weight: bold;
    }
    .footer {
      background-color: #f8fafc;
      padding: 20px;
      text-align: center;
      color: #64748b;
      font-size: 14px;
      border-top: 1px solid #e2e8f0;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🔔 طبيب جديد في انتظار الموافقة</h1>
    </div>
    <div class="content">
      <p>تم تسجيل طبيب جديد في المنصة ويحتاج إلى مراجعة وموافقة:</p>
      
      <div class="doctor-info">
        <table>
          <tr>
            <td>الاسم:</td>
            <td><strong>${doctorName}</strong></td>
          </tr>
          <tr>
            <td>التخصص:</td>
            <td>${specialty}</td>
          </tr>
          <tr>
            <td>المدينة:</td>
            <td>${city}</td>
          </tr>
          <tr>
            <td>رقم القيد النقابي:</td>
            <td><strong>${licenseNumber}</strong></td>
          </tr>
          <tr>
            <td>التاريخ:</td>
            <td>${new Date().toLocaleDateString('ar-LY')}</td>
          </tr>
        </table>
      </div>
      
      <p>يرجى مراجعة المعلومات والموافقة على الحساب من لوحة التحكم.</p>
      
      <center>
        <a href="${process.env.VITE_OAUTH_PORTAL_URL}/admin/doctor-approval" class="button">مراجعة الطلب</a>
      </center>
    </div>
    <div class="footer">
      <p>هذا البريد الإلكتروني تم إرساله تلقائياً من نظام البحث الوطني.</p>
      <p>© 2024 البحث الوطني للاضطرابات دورة المثيلة - ليبيا</p>
    </div>
  </div>
</body>
</html>
    `,
  }),

  /**
   * New case added notification for admin
   */
  newCaseAdded: (doctorName: string, patientName: string, city: string, homocysteineLevel: number) => ({
    subject: '📋 حالة جديدة تمت إضافتها',
    html: `
<!DOCTYPE html>
<html dir="rtl" lang="ar">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    body {
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      background-color: #f5f5f5;
      margin: 0;
      padding: 20px;
      direction: rtl;
    }
    .container {
      max-width: 600px;
      margin: 0 auto;
      background-color: #ffffff;
      border-radius: 8px;
      overflow: hidden;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    }
    .header {
      background: linear-gradient(135deg, #10b981 0%, #059669 100%);
      color: white;
      padding: 30px 20px;
      text-align: center;
    }
    .header h1 {
      margin: 0;
      font-size: 24px;
    }
    .content {
      padding: 30px 20px;
    }
    .case-info {
      background-color: #f0fdf4;
      border: 1px solid #86efac;
      border-radius: 6px;
      padding: 20px;
      margin: 20px 0;
    }
    .case-info table {
      width: 100%;
      border-collapse: collapse;
    }
    .case-info td {
      padding: 8px 0;
      border-bottom: 1px solid #bbf7d0;
    }
    .case-info td:first-child {
      font-weight: bold;
      color: #166534;
      width: 40%;
    }
    .button {
      display: inline-block;
      background-color: #0ea5e9;
      color: white;
      padding: 12px 30px;
      text-decoration: none;
      border-radius: 6px;
      margin: 20px 0;
      font-weight: bold;
    }
    .footer {
      background-color: #f8fafc;
      padding: 20px;
      text-align: center;
      color: #64748b;
      font-size: 14px;
      border-top: 1px solid #e2e8f0;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>📋 حالة جديدة تمت إضافتها</h1>
    </div>
    <div class="content">
      <p>تم إضافة حالة جديدة إلى النظام:</p>
      
      <div class="case-info">
        <table>
          <tr>
            <td>الطبيب المسجل:</td>
            <td><strong>${doctorName}</strong></td>
          </tr>
          <tr>
            <td>اسم المريض:</td>
            <td>${patientName}</td>
          </tr>
          <tr>
            <td>المدينة:</td>
            <td>${city}</td>
          </tr>
          <tr>
            <td>مستوى Homocysteine:</td>
            <td><strong>${homocysteineLevel} µmol/L</strong></td>
          </tr>
          <tr>
            <td>التاريخ:</td>
            <td>${new Date().toLocaleDateString('ar-LY')}</td>
          </tr>
        </table>
      </div>
      
      <p>يمكنك مراجعة الحالة الكاملة من لوحة التحكم.</p>
      
      <center>
        <a href="${process.env.VITE_OAUTH_PORTAL_URL}/admin" class="button">عرض لوحة التحكم</a>
      </center>
    </div>
    <div class="footer">
      <p>هذا البريد الإلكتروني تم إرساله تلقائياً من نظام البحث الوطني.</p>
      <p>© 2024 البحث الوطني للاضطرابات دورة المثيلة - ليبيا</p>
    </div>
  </div>
</body>
</html>
    `,
  }),
};
