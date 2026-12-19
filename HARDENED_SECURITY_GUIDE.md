# دليل تفعيل الحماية المتقدمة للخادم (Firebase App Check + قواعد مشددة)

1. افتح لوحة Firebase Console ← **App Check** ← فعّل **Play Integrity** لتطبيق أندرويد الرسمي.
2. عند الرغبة بتفعيل قواعد مشدّدة بالكامل: فعّل **Anonymous Sign-In** في Authentication، ثم الصق محتوى ملف `firestore.rules.hardened` داخل **Firestore Rules** واضغط **Publish**.
3. اجعل مستودع الإدارة على GitHub بحالة **Private** ولا ترفع ملف `release.keystore` أبداً لأي مستودع عام.
