# BLOOD-OATH-MEDAL-BUILDER
Advanced bilingual Discord bot for OPBR medal building, tag calculations and medal recommendations.

## التشغيل | Setup

1. ثبّت Node.js 20 أو أحدث.
2. انسخ `.env.example` إلى `.env` وضع `DISCORD_TOKEN` (من Discord Developer Portal). لا ترفع هذا الملف.
3. ضع في `DATA_URL` رابط ملف JSON للبيانات، و`SYNC_HOURS` لعدد الساعات بين التحديثات.
4. شغّل: `npm install` ثم `npm run build` ثم `npm start`.
5. ادعُ البوت بصلاحيتي `bot` و `applications.commands`.

الأوامر: `/medal` و `/set`.

### صيغة البيانات | Data format

```json
[{"id": "1", "name_en": "Name", "name_ar": "الاسم", "unique_traits": [], "extra_traits": [], "tags": [], "image_url": "https://..."}]
```
