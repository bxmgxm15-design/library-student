# دليل تفعيل الإشعارات و Storage وقواعد الأمان في Firebase

## 1. تفعيل الإشعارات (Firebase Cloud Messaging + Firestore)
1. افتح **Firebase Console** ثم مشروع `nurs-study`.
2. من القائمة الجانبية: **Build → Messaging** (أو **Project Settings → Cloud Messaging**).
3. في قسم **Web Push certificates** اضغط **Generate key pair** واحفظ مفتاح **VAPID key**.
4. ارفع ملف `firebase-messaging-sw.js` الموجود في الحزمة إلى الجذر الرئيسي لمستودع GitHub Pages.
5. **في التطبيقين حالياً**: نظام الإشعارات الفوري عبر Firestore (`app_notifications`) يعمل فوراً بدون الحاجة لخادم مدفوع — بمجرد نشر إعلان من الإدارة، يصل للطلبة فوراً داخل التطبيق وكتنبيه متصفح (بعد ضغط الطالب على جرس الإشعارات ← «تفعيل إشعارات الجهاز»).
6. **لإشعارات الخلفية حتى عند إغلاق التطبيق (Android / Web Push)**:
   - فعّل خطة **Blaze** (الحد المجاني يكفي لآلاف الإشعارات شهرياً).
   - ثبّت **Firebase CLI** وأنشئ **Cloud Function** تستمع على `app_notifications/{id}` (`onCreate`) وتُرسل عبر `admin.messaging().sendToTopic("students", ...)`.

## 2. تفعيل Firebase Storage للملفات الضخمة
1. من القائمة الجانبية: **Build → Storage → Get started**.
2. الصق محتوى ملف `storage.rules` في تبويب **Rules** واضغط **Publish**.
3. بعد ذلك يمكنك رفع ملفات PDF كبيرة مباشرة من نموذج إضافة المادة في تطبيق الإدارة.

## 3. تأمين قواعد Firestore (مهم جداً قبل أو بعد الإطلاق)
1. من القائمة الجانبية: **Build → Authentication → Sign-in method** وفعّل **Email/Password**.
2. أنشئ حساب المشرف من تبويب **Users** وانسخ الـ **UID**.
3. استبدل `YOUR_ADMIN_UID` في ملفي `firestore.rules` و`storage.rules` بالـ UID الخاص بك.
4. الصق `firestore.rules` في **Firestore Database → Rules** واضغط **Publish**.
