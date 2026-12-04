# ARUN SUIT

เว็บไซต์แนะนำร้านตัดเย็บและแคตตาล็อกสินค้าแบบ one-page สำหรับ บริษัท อรุณ สูท จำกัด

## Run locally

```bash
npm install
npm run dev
```

## Product catalogue

`npm run catalogue` ดึงข้อมูลรายการจริงจากหมวดแฟชั่นของ Central Online แล้วดาวน์โหลดภาพไว้ที่ `public/products` พร้อมสร้างข้อมูลใน `lib/products.ts` จำนวน 58 รายการ โดยซ่อนชื่อแบรนด์และใช้ราคาเดโม 300–1,500 บาท กลุ่มราคา 300–500 บาทมีจำนวนมากกว่า

รายการและราคาบนเว็บเป็นข้อมูลอ้างอิงสำหรับเดโม ควรตรวจสอบราคา สี และสต็อกกับร้านก่อนใช้งานจริง

## Static deploy

```bash
npm run lint
npm run build
npx wrangler deploy --dry-run
```

โปรเจกต์ใช้ `output: 'export'` และ `wrangler.toml` ชี้ไปที่ `./out` สำหรับ Cloudflare static assets

โดเมนใน `.env.production` ตั้งต้นไว้ที่ `https://arunsuit.com` เนื่องจากยังไม่ได้รับโดเมนจากลูกค้า สามารถเปลี่ยนผ่าน `NEXT_PUBLIC_SITE_URL` ได้
