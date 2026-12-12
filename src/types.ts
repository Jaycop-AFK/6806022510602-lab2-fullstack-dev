// CP1: เขียน type ของข้อมูลอุปกรณ์ แทนที่สองบรรทัดที่มี TODO
//
// Lab 1 เก็บสถานะเป็น available: true / false


// Lab 2 เปลี่ยนเป็น status ที่มีได้สองค่า และเก็บว่าใครยืม
//

// 1. Status: literal union ของ "available" กับ "borrowed" (ห้ามใช้ enum)
// 2. Equipment: interface ที่มี
//    - id: number
//    - name: string
//    - status: Status
//    - borrowedBy: string แบบไม่บังคับ (ใส่ ?) มีเมื่อถูกยืม
//
// ผลที่ควรเห็น: npm run typecheck ไม่มี error ใน types.ts, store.ts และ test/

export type Status = "available" | "borrowed"; // TODO CP1

export interface Equipment {
    id: number;
    name: string;
    status: Status;
    borrowedBy?: string;
} // TODO CP1
