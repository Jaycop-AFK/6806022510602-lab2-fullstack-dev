# Lab 2: ระบบยืม-คืนอุปกรณ์ v1 (TypeScript)

ต่อยอดจาก Lab 1: แอปเดิมที่แสดงรายการอุปกรณ์ได้อย่างเดียว วันนี้ทำให้ **เพิ่ม ดู ยืม/คืน และลบ** ได้ครบ
พร้อมกฎ "ยืมได้ไม่เกิน 3 ชิ้นต่อคน" และเขียนด้วย TypeScript

## อะไรมาจาก Lab 1 อะไรใหม่

| | Lab 1 | Lab 2 |
|---|---|---|
| ข้อมูล | `public/data.json` อุปกรณ์ 4 ชิ้น | ชุดเดียวกัน อยู่ใน `src/data/store.ts` |
| สถานะ | `available: true / false` | `status: "available" \| "borrowed"` และ `borrowedBy` บอกว่าใครยืม |
| โค้ด | `main.js` ไฟล์เดียว | แยกไฟล์ตามหน้าที่ (ตารางด้านล่าง) |
| ภาษา | JavaScript | TypeScript (`strict`) |
| แสดงรายการ | `for...of` + `createElement("li")` | ใช้วิธีเดิม ย้ายไปอยู่ใน `render()` แล้วเพิ่มปุ่ม |
| ตรวจงาน | `npm test` | `npm test` และ `npm run typecheck` |

## ไฟล์ในโปรเจกต์

| ไฟล์ | หน้าที่ | ใครเขียน |
|---|---|---|
| `src/types.ts` | type ของข้อมูล | นักศึกษา (CP1) |
| `src/domain/borrowRules.ts` | กฎของระบบ ไม่ยุ่งกับหน้าจอ | นักศึกษา (CP2–CP4) |
| `src/ui/main.ts` | หน้าจอ: DOM และ event | นักศึกษา มีโครงให้ (CP5–CP6) |
| `src/data/store.ts` | เก็บข้อมูลในหน่วยความจำ | ให้ไว้ |
| `test/borrowRules.test.ts` | เทสกฎของระบบ (CP2–CP4) | ให้ไว้ **ห้ามแก้** |
| `test/ui.test.ts` | เทสหน้าจอ: กดปุ่มจริงในหน้าจำลอง (CP5–CP6) | ให้ไว้ **ห้ามแก้** |
| `index.html`, `style.css` | โครงหน้าและสี | ให้ไว้ แก้ชื่อผู้พัฒนา |

ข้อมูลอยู่ในหน่วยความจำ รีเฟรชหน้าแล้วกลับเป็นค่าเริ่มต้น (ตั้งใจ สัปดาห์ 5 จะต่อกับ API)

## กติกา

- ห้ามใช้ `any`, `as` และ `!` ให้แก้ด้วยการเช็ค (`if`, `instanceof`, `=== undefined`)
- ห้ามแก้ไฟล์ใน `test/`
- ใช้ AI ได้ แต่ต้องอธิบายโค้ดของตัวเองได้ทุกบรรทัด และเขียนในหัวข้อ "ใช้ AI ตรงไหน" ท้ายไฟล์นี้ (ไม่มีโทษ)
- repo เป็น Public ห้ามใส่รหัสนักศึกษา รหัสผ่าน หรือ API key และใช้อีเมล `noreply` ของ GitHub เหมือน Lab 1

## CP0 รับงานและรันโปรเจกต์ (10 นาที)

1. เปิด repo ต้นแบบ กด **Use this template** สร้าง repo ของตัวเองแบบ **Public**
2. รันคำสั่ง

```bash
git clone <url ของ repo เรา>
cd <ชื่อโฟลเดอร์>
git config user.name "ชื่อ นามสกุล"
git config user.email "อีเมล noreply จาก GitHub"
npm install
npm run dev
```

3. แก้ `index.html` ใส่ชื่อผู้พัฒนาเดียวกับ Lab 1
4. เปิด Terminal ใหม่ แล้วรัน

```bash
npm test
npm run typecheck
```

ผลที่ควรเห็น: หน้าเว็บขึ้น "มีอุปกรณ์ 4 รายการ" แต่ยังไม่มีรายการ
**เทสแดงทั้งหมด และ typecheck มี error เป็นเรื่องปกติ** เพราะยังไม่ได้เขียนโค้ด

## CP1 type ของข้อมูล (15 นาที)

เปิด `src/types.ts` ทำตาม TODO: `type Status` แบบ literal union และ `interface Equipment`

ผลที่ควรเห็น: `npm run typecheck` ผ่าน (เทสยังแดง)

## CP2 กฎการยืม (20 นาที)

ใน `src/domain/borrowRules.ts` เขียน `listAvailable` และ `canBorrow`
ลบบรรทัด `return todo(...)` ของฟังก์ชันนั้นแล้วเขียนแทน

ผลที่ควรเห็น: เทสกลุ่ม `CP2` ผ่าน

```bash
npm test
```

## CP3 ยืมและคืน (20 นาที)

เขียน `borrowItem` และ `returnItem`: คืน array ใหม่ด้วย `map` + spread ทำผิดกฎให้ `throw new Error("...")`

ผลที่ควรเห็น: เทสกลุ่ม `CP3` ผ่าน รวมถึง "ไม่แก้ array เดิม" และ "ไม่มีใครถือเกิน 3 ชิ้น"

> ถ้าเห็น `ต้องคืน array ใหม่ ห้ามแก้ array หรือ object ที่รับเข้ามา` แปลว่าโค้ดไปแก้ของเดิม
> เช่น `item.status = ...`, `push`, `splice`

## CP4 เพิ่มและลบ (15 นาที)

เขียน `addItem` และ `removeItem` ระวังกับดัก id: ใช้ `items.length + 1` แล้ว id ซ้ำหลังลบรายการกลาง

เมื่อเขียนครบทุกฟังก์ชัน typecheck จะเตือน `'todo' is declared but its value is never read` ให้ลบฟังก์ชัน `todo` ท้ายไฟล์

ผลที่ควรเห็น: `npm test` ผ่านทั้งหมด และ `npm run typecheck` ผ่าน แล้ว commit

```bash
git add .
git commit -m "feat: กฎการยืม-คืน"
git push
```

## CP5 วาดรายการบนหน้าจอ (25 นาที)

ใน `src/ui/main.ts` เขียน `render()` ตาม TODO ต่อยอดจากโค้ด Lab 1 CP5

- ล้างของเก่าด้วย `list.replaceChildren()`
- สร้าง `<li>` ด้วย `createElement` ใส่ข้อความด้วย `textContent` **ห้ามใช้ `innerHTML` กับชื่ออุปกรณ์**
- ปุ่ม "ยืม" หรือ "คืน" และ "ลบ" มี `dataset.id` และ `dataset.action`

ผลที่ควรเห็น: เห็นอุปกรณ์ 4 ชิ้นพร้อมปุ่ม และข้อความ "มีอุปกรณ์ 4 รายการ · ว่าง 2" เทสกลุ่ม `CP5` ใน `test/ui.test.ts` ผ่าน

## CP6 ทำให้ปุ่มใช้งานได้ (15 นาที)

- ฟอร์มเพิ่ม: event `submit` + `event.preventDefault()`
- ปุ่มในรายการ: ผูก `click` ที่ `list` ครั้งเดียว (event delegation) อ่าน `Number(button.dataset.id)`
- ทุก event: เรียกกฎ → `saveItems(items)` → `render(items)` และห่อด้วย `try/catch` แสดงข้อความ error ด้วย `showMessage`

ผลที่ควรเห็น: เพิ่ม ยืม คืน ลบ ได้ครบ ยืมชิ้นที่ 4 แล้วเห็นข้อความแจ้ง หน้าไม่ค้าง เทสกลุ่ม `CP6` ผ่าน (รัน `npm test`)

## CP7 ตอบคำถามและส่งงาน (5 นาที)

GitHub Actions รัน 3 ขั้น: ตรวจ type, เทสกฎ (CP2–CP4), เทสหน้าจอ (CP5–CP6) เปิดดูว่าขั้นไหนแดงเพื่อรู้ว่าติดที่ checkpoint ไหน

1. ตอบสี่คำถามในหัวข้อ "คำตอบ" ด้านล่าง
2. ส่งขึ้น GitHub

```bash
git add .
git commit -m "feat: หน้าจอยืม-คืนอุปกรณ์"
git push
```

3. รอจนมีเครื่องหมายถูกสีเขียวข้าง commit ล่าสุด แล้วส่งลิงก์ repo ใน Google Classroom

**ผ่าน** เมื่อ

1. `npm test` และ `npm run typecheck` ผ่าน
2. แอปทำ CRUD ได้ครบ และยืมชิ้นที่ 4 ไม่ได้
3. README ตอบสี่คำถาม และบอกว่าใช้ AI ตรงไหน
4. push แล้ว GitHub Actions เขียว

## เสร็จเร็ว ทำอะไรต่อ (ไม่บังคับ ไม่นับคะแนนเพิ่ม)

- **นับจาก state:** แสดง "ก้องยืมอยู่ 1/3 ชิ้น" โดยคำนวณจาก `items` ทุกครั้งที่ render ไม่เก็บตัวเลขแยก
- **ค้นหา:** ช่องค้นหาที่กรองรายการตามชื่อทุกครั้งที่พิมพ์ (event `input`)
- **วันคืน:** `calculateDueDate(start: Date, days: number): Date` ที่ไม่แก้ `Date` ที่รับเข้ามา
- **เขียนกฎก่อนโค้ด:** กฎการยืมแบบ Given / When / Then 3 ข้อ

## ปัญหาที่พบบ่อย

| อาการ | วิธีแก้ |
|---|---|
| `'item' is possibly 'undefined'` | `find` อาจหาไม่เจอ เช็ค `if (item === undefined)` ก่อนใช้ |
| `'list' is possibly 'null'` ทั้งที่เช็คแล้ว | ฟังก์ชันที่ใช้ element ให้เขียนเป็น arrow function `const render = () => {...}` ไม่ใช่ `function render() {...}` |
| `Property 'value' does not exist on type 'Element'` | เช็คด้วย `instanceof HTMLInputElement` |
| `must be imported using a type-only import` | เขียน `import type { Equipment } from "../types"` |
| `Type 'string' is not assignable to type 'Status'` (บรรทัดล่างสุดของ error ยาว ๆ) | เก็บ object ไว้ในตัวแปรก่อน TS จึงมอง `"borrowed"` เป็น `string` ให้ใส่ type `const changed: Equipment = {...}` หรือ return object ตรง ๆ |
| `'todo' is declared but its value is never read` | เขียนครบแล้ว ลบฟังก์ชัน `todo` ท้าย `borrowRules.ts` |
| กดเพิ่มแล้วหน้ารีโหลด รายการหาย | ใส่ `event.preventDefault()` |
| ปุ่มที่ render ใหม่กดไม่ได้ | ผูก listener ที่ `list` ไม่ใช่ที่ปุ่มแต่ละอัน |
| เทสเขียว แต่ typecheck แดง | เทสไม่ตรวจ type อ่านข้อความจาก `npm run typecheck` |
| หน้าเว็บว่าง ไม่มีอะไรเลย | ดู error ในแท็บ Console ของ DevTools |

## ทำไม่ทันในคาบ

ทำต่อที่บ้านได้ push ให้ครบ และส่งลิงก์ใน Google Classroom ภายในวันที่ผู้สอนกำหนดใน Classroom

---

## คำตอบ

<!-- CP7: ตอบสั้น ๆ ข้อละ 1–3 บรรทัด จากการลองกับแอปจริง -->

1. กดปุ่มยืมซ้ำ ๆ แล้วเป็นอย่างไร
   - ยืมได้ถึงชิ้นที่ 3 ชิ้นที่ 4 ขึ้นข้อความ ยืมไม่ได้เกินจำนวน
2. กรอกชื่อว่าง หรือมีแต่ช่องว่าง แล้วเป็นอย่างไร
   - ไม่เพิ่มรายการ ขึ้นข้อความ "ชื่ออุปกรณ์ว่าง" บนหน้าจอ
3. ลบรายการกลางแล้วเพิ่มใหม่ id ซ้ำไหม เพราะอะไร
   - ไม่ซ้ำ เพราะ addItem ใช้ id ที่มากที่สุดในรายการ + 1 ไม่ใช่ `items.length + 1` (ถ้าใช้ length หลังลบ id 2 จาก [1,2,3,4] จะได้ id ซ้ำกับของเดิม)
4. กฎของระบบมีข้ออะไรบ้าง และเทสข้อไหนยืนยัน
   - ยืมได้เฉพาะชิ้นที่มีอยู่และว่าง: เทส "id ที่ไม่มีอยู่ ยืมไม่ได้", "ชิ้นที่ถูกยืมไปแล้ว ยืมไม่ได้"
   - ยืมได้ไม่เกิน 3 ชิ้นต่อคน นับแยกรายคน: เทส "ถือครบ 3 ชิ้นแล้ว ยืมเพิ่มไม่ได้", "คนอื่นถือครบแล้ว ไม่เกี่ยวกับเรา", "กดยืมทุกชิ้นซ้ำ ๆ แล้วไม่มีใครถือเกิน 3 ชิ้น"
   - คืนได้เฉพาะชิ้นที่ถูกยืมอยู่ และคืนแล้วไม่มีผู้ยืม: เทส "คืนชิ้นที่ว่างอยู่ หรือ id ที่ไม่มี ต้อง throw Error", "คืนแล้วชิ้นนั้นว่าง และไม่มีผู้ยืม"
   - ชื่อต้องไม่ว่างหลัง trim: เทส "ชื่อว่าง หรือมีแต่ช่องว่าง ต้อง throw Error"
   - id ใหม่ต้องไม่ซ้ำ: เทส "ลบรายการกลางแล้วเพิ่มใหม่ id ต้องไม่ซ้ำ" และ "เพิ่มและลบสลับกันหลายรอบ id ไม่ซ้ำเลย"
   - ทุกฟังก์ชันไม่แก้ array เดิม: เทส "ไม่แก้ array เดิม" ของแต่ละฟังก์ชัน 

