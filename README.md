# سفریار — نسخه آماده جشنواره (فاز ۲۰۳)

## تغییرات این نسخه
- کلید API از index.html حذف شد؛ ربات از طریق `/api/support-bot` (فایل server/support-bot-proxy.js) صدا زده می‌شود.
- سئو: title، description، canonical، Open Graph، JSON-LD، robots.txt، sitemap.xml، og-image.png، محتوای noscript.
- تحلیل رفتار: Clarity و Google Analytics (فقط با پر کردن شناسه فعال می‌شوند) + sfTrack برای ثبت رویداد.
- صدا: Web Audio برای پیام‌های موفق/خطا/هشدار/اطلاع، با دکمه خاموش‌کردن.
- صفحه عمومی راهنمای کاربر: `#/user-guide` (لینک در بخش پشتیبانی).

## کارهایی که باید خودتان بکنید
1. در پنل GapGPT کلید قبلی را باطل و کلید جدید بسازید.
2. `YOUR-DOMAIN.ir` را در index.html، robots.txt و sitemap.xml با دامنه واقعی جایگزین کنید.
3. در ابتدای فایل (SEFARYAR_ANALYTICS) شناسه clarityId و gaId را بگذارید.
4. اجرا: `SUPPORT_BOT_API_KEY=کلید_جدید node server/support-bot-proxy.js`
5. سایت را در Google Search Console ثبت کنید.
