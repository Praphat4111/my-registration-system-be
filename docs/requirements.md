# Requirements Summary

## เป้าหมาย

สร้างและ deploy ระบบลงทะเบียนเข้างาน Event Registration System สำหรับ CMD AI Adoption Exam 2026 - Problem 4 ให้ senior เปิด URL ทดสอบ flow จริงได้

ระบบต้องรองรับผู้ใช้ลงทะเบียนพร้อมอัปโหลดเอกสาร กลับมาดูและแก้ไขข้อมูลด้วย reference code และ password และให้แอดมินดูรายการลงทะเบียนพร้อมดาวน์โหลด PDF name tag ได้

## Scope หลัก

ทำเป็นหนึ่ง repo ที่มี user pages, admin pages และ API อยู่ในโปรเจกต์เดียวกันตาม requirement ของโจทย์

เลือก stack อย่างใดอย่างหนึ่งจากรายการนี้เท่านั้น:

- Next.js
- Nest.js
- Go

Implementation ปัจจุบันของ repo นี้รวมเป็น:

- Next.js app, user pages, admin pages และ API routes: `event-registration-system`

## User Requirements

ผู้ใช้ต้องสามารถ:

- กรอกฟอร์มลงทะเบียนด้วยข้อมูลพื้นฐาน เช่น name, email, phone และข้อมูลอื่นที่ event จริงควรถาม
- อัปโหลด supporting documents ได้หลายไฟล์
- ตั้ง password ตอนส่งใบลงทะเบียน
- ได้รับ reference code หลัง submit สำเร็จ
- กลับเข้ามาดู submission เดิมด้วย reference code และ password
- แก้ไขข้อมูลใน submission ได้
- replace เอกสารเดิมหรือ add เอกสารใหม่ได้

## Admin Requirements

แอดมินต้องสามารถ:

- log in ด้วย username และ password จาก `.env`
- ดูรายการ registrations ทั้งหมด
- click registration เพื่อดูรายละเอียด
- download name tag PDF สำหรับแต่ละ registration ได้

## API Requirements

API ต้องรองรับ:

- Registration create พร้อม form fields, password และ multiple file upload
- Reference code generation
- Returning user authentication ด้วย reference code และ password
- Registration read/update สำหรับ returning user
- Document add/replace/remove ตามที่ frontend ต้องใช้
- Admin login ด้วย credentials จาก `.env`
- Admin registration list/detail
- PDF name tag generation/download

## Tests

ต้องมี test ที่สะท้อนความเสี่ยงสำคัญของระบบ event จริง เช่น:

- ลงทะเบียนสำเร็จและได้ reference code
- Password ไม่ถูกส่งกลับจาก API
- ผู้ใช้กลับมา login ด้วย reference code และ password ได้
- ผู้ใช้แก้ไขข้อมูลหรือเอกสารได้
- Admin login สำเร็จด้วย `.env` credentials
- Admin เข้า list/detail ได้หลัง login
- PDF name tag download ได้

## Deployment Requirement

ต้อง deploy ให้มี URL ที่ senior เปิดทดสอบได้

URL check flow ที่ต้องผ่าน:

1. Senior เปิด deployed URL
2. Submit registration พร้อม files
3. เก็บ reference code ที่ระบบแสดง
4. กลับเข้ามาด้วย reference code และ password
5. แก้ไขข้อมูลหรือเอกสารบางอย่าง
6. เปิด admin page
7. Login ด้วย admin credentials
8. เปิดรายการ registrations
9. เปิดรายละเอียด registration
10. Download tag PDF

## Deliverables

ต้องส่ง:

- Deployed URL
- Code ให้ senior ดูที่เครื่องหรือ repo
- Tests

## Current Deployment

- Production URL: `https://event-registration-system-lime.vercel.app`
- Admin URL: `https://event-registration-system-lime.vercel.app/admin/login`
- Admin username: `admin`
- Admin password: configured in Vercel environment variables

## คำศัพท์สำคัญ

- Reference code: รหัสที่ระบบให้ผู้ใช้หลังลงทะเบียน ใช้กลับเข้ามาดูหรือแก้ไขข้อมูลได้
- Tag: ป้ายชื่อผู้ลงทะเบียน ในโจทย์นี้ต้องเป็น PDF ไม่ใช่ป้ายกระดาษจริง
