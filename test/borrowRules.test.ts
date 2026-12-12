// เทสกฎของระบบ (ให้ไว้ ห้ามแก้ไฟล์นี้)
// ชื่อกลุ่มบอก checkpoint: เขียน CP ไหนเสร็จ เทสกลุ่มนั้นควรผ่าน
import { describe, expect, test } from "vitest";
import type { Equipment } from "../src/types";
import {
  MAX_BORROW,
  addItem,
  borrowItem,
  canBorrow,
  listAvailable,
  removeItem,
  returnItem,
} from "../src/domain/borrowRules";

// ข้อมูลชุดเดียวกับ Lab 1
function sample(): Equipment[] {
  return [
    { id: 1, name: "กล้อง", status: "available" },
    { id: 2, name: "โปรเจกเตอร์", status: "borrowed", borrowedBy: "อาจารย์" },
    { id: 3, name: "ไมโครโฟน", status: "available" },
    { id: 4, name: "ขาตั้งกล้อง", status: "borrowed", borrowedBy: "อาจารย์" },
  ];
}

// ก้องถืออยู่ n ชิ้น (id 1..n) และมีของว่างอีก 1 ชิ้น id 99
function holding(n: number): Equipment[] {
  const held = Array.from(
    { length: n },
    (_, k): Equipment => ({ id: k + 1, name: `ของชิ้นที่ ${k + 1}`, status: "borrowed", borrowedBy: "ก้อง" }),
  );
  return [...held, { id: 99, name: "ลำโพง", status: "available" }];
}

// แช่แข็ง array และ object ข้างใน ถ้าโค้ดแก้ของเดิม (push, splice, item.status = ...) จะ error ทันที
function frozen(items: Equipment[]): readonly Equipment[] {
  for (const item of items) Object.freeze(item);
  return Object.freeze(items);
}

const IMMUTABLE = "ต้องคืน array ใหม่ ห้ามแก้ array หรือ object ที่รับเข้ามา";

// เรียกฟังก์ชันกับข้อมูลที่แช่แข็งไว้ แล้วตรวจว่าได้ array ใหม่ และของเดิมไม่เปลี่ยน
function expectNoMutation(run: (items: readonly Equipment[]) => Equipment[]): void {
  const before = sample();
  let next: Equipment[];
  try {
    next = run(frozen(before));
  } catch (err) {
    if (err instanceof TypeError) throw new Error(`${IMMUTABLE} (${err.message})`);
    throw err;
  }
  expect(next, IMMUTABLE).not.toBe(before);
  expect(before, IMMUTABLE).toEqual(sample());
}

describe("CP2 listAvailable", () => {
  test("คืนเฉพาะชิ้นที่ว่าง", () => {
    const ids = listAvailable(frozen(sample())).map((item) => item.id);
    expect(ids).toEqual([1, 3]);
  });

  test("รายการว่าง ได้ array ว่าง", () => {
    expect(listAvailable(frozen([]))).toEqual([]);
  });
});

describe("CP2 canBorrow", () => {
  test("ยืมของว่างได้ เมื่อยังไม่ได้ถืออะไร", () => {
    expect(canBorrow(frozen(holding(0)), 99, "ก้อง")).toBe(true);
  });

  test(`ถือ ${MAX_BORROW - 1} ชิ้น ยังยืมได้อีก`, () => {
    expect(canBorrow(frozen(holding(MAX_BORROW - 1)), 99, "ก้อง")).toBe(true);
  });

  test(`ถือครบ ${MAX_BORROW} ชิ้นแล้ว ยืมเพิ่มไม่ได้`, () => {
    expect(canBorrow(frozen(holding(MAX_BORROW)), 99, "ก้อง")).toBe(false);
  });

  test("คนอื่นถือครบแล้ว ไม่เกี่ยวกับเรา", () => {
    expect(canBorrow(frozen(holding(MAX_BORROW)), 99, "ฟ้า")).toBe(true);
  });

  test("id ที่ไม่มีอยู่ ยืมไม่ได้", () => {
    expect(canBorrow(frozen(sample()), 404, "ก้อง")).toBe(false);
  });

  test("ชิ้นที่ถูกยืมไปแล้ว ยืมไม่ได้", () => {
    expect(canBorrow(frozen(sample()), 2, "ก้อง")).toBe(false);
  });
});

describe("CP3 borrowItem", () => {
  test("ชิ้นที่ยืมเป็น borrowed และรู้ว่าใครยืม", () => {
    const next = borrowItem(frozen(sample()), 1, "ก้อง");
    expect(next.find((item) => item.id === 1)).toEqual({
      id: 1,
      name: "กล้อง",
      status: "borrowed",
      borrowedBy: "ก้อง",
    });
    expect(next).toHaveLength(4);
  });

  test("ไม่แก้ array เดิม", () => {
    expectNoMutation((items) => borrowItem(items, 1, "ก้อง"));
  });

  test("ยืมผิดกฎต้อง throw Error", () => {
    expect(() => borrowItem(frozen(sample()), 1, "ก้อง"), "ยืมถูกกฎต้องไม่ throw").not.toThrow();
    expect(() => borrowItem(frozen(sample()), 2, "ก้อง")).toThrow(Error);
    expect(() => borrowItem(frozen(sample()), 404, "ก้อง")).toThrow(Error);
    expect(() => borrowItem(frozen(holding(MAX_BORROW)), 99, "ก้อง")).toThrow(Error);
  });

  test(`กดยืมทุกชิ้นซ้ำ ๆ แล้วไม่มีใครถือเกิน ${MAX_BORROW} ชิ้น`, () => {
    let items: Equipment[] = Array.from(
      { length: 6 },
      (_, k): Equipment => ({ id: k + 1, name: `ของชิ้นที่ ${k + 1}`, status: "available" }),
    );
    for (let round = 0; round < 2; round++) {
      for (const { id } of [...items]) {
        try {
          items = borrowItem(items, id, "ก้อง");
        } catch {
          // ยืมไม่ได้ตามกฎ ถูกต้องแล้ว
        }
      }
    }
    const held = items.filter((item) => item.borrowedBy === "ก้อง");
    expect(held).toHaveLength(MAX_BORROW);
  });
});

describe("CP3 returnItem", () => {
  test("คืนแล้วชิ้นนั้นว่าง และไม่มีผู้ยืม", () => {
    const back = returnItem(frozen(sample()), 2).find((item) => item.id === 2);
    expect(back?.status).toBe("available");
    expect(back?.borrowedBy).toBeUndefined();
  });

  test("ไม่แก้ array เดิม", () => {
    expectNoMutation((items) => returnItem(items, 2));
  });

  test("คืนชิ้นที่ว่างอยู่ หรือ id ที่ไม่มี ต้อง throw Error", () => {
    expect(() => returnItem(frozen(sample()), 2), "คืนชิ้นที่ถูกยืมอยู่ต้องไม่ throw").not.toThrow();
    expect(() => returnItem(frozen(sample()), 1)).toThrow(Error);
    expect(() => returnItem(frozen(sample()), 404)).toThrow(Error);
  });

  test("ยืมแล้วคืน ได้ข้อมูลเหมือนเดิม", () => {
    const start = sample();
    const end = returnItem(borrowItem(frozen(start), 1, "ก้อง"), 1);
    expect(end.find((item) => item.id === 1)?.status).toBe("available");
    expect(end.find((item) => item.id === 1)?.borrowedBy).toBeUndefined();
  });
});

describe("CP4 addItem", () => {
  test("เพิ่มต่อท้าย ตัดช่องว่าง และเป็นของว่าง", () => {
    const next = addItem(frozen(sample()), "  แท็บเล็ต  ");
    expect(next).toHaveLength(5);
    expect(next[4]).toEqual({ id: 5, name: "แท็บเล็ต", status: "available" });
  });

  test("รายการว่าง ได้ id 1", () => {
    expect(addItem(frozen([]), "กล้อง")[0]?.id).toBe(1);
  });

  test("ชื่อว่าง หรือมีแต่ช่องว่าง ต้อง throw Error", () => {
    expect(() => addItem(frozen(sample()), "แท็บเล็ต"), "ชื่อปกติต้องไม่ throw").not.toThrow();
    expect(() => addItem(frozen(sample()), "")).toThrow(Error);
    expect(() => addItem(frozen(sample()), "   ")).toThrow(Error);
  });

  test("ลบรายการกลางแล้วเพิ่มใหม่ id ต้องไม่ซ้ำ (กับดัก length + 1)", () => {
    const afterRemove = sample().filter((item) => item.id !== 2); // เหลือ id 1, 3, 4
    const ids = addItem(frozen(afterRemove), "แท็บเล็ต").map((item) => item.id);
    expect(new Set(ids).size, `id ซ้ำกัน: ${ids.join(", ")}`).toBe(ids.length);
  });

  test("ไม่แก้ array เดิม", () => {
    expectNoMutation((items) => addItem(items, "แท็บเล็ต"));
  });
});

describe("CP4 removeItem", () => {
  test("ลบชิ้นที่เลือก ชิ้นอื่นอยู่ครบ", () => {
    const ids = removeItem(frozen(sample()), 2).map((item) => item.id);
    expect(ids).toEqual([1, 3, 4]);
  });

  test("ไม่แก้ array เดิม", () => {
    expectNoMutation((items) => removeItem(items, 2));
  });

  test("เพิ่มและลบสลับกันหลายรอบ id ไม่ซ้ำเลย", () => {
    let items: Equipment[] = sample();
    for (const name of ["ก", "ข", "ค", "ง"]) {
      items = addItem(items, name);
      items = removeItem(items, items[1]?.id ?? 0);
    }
    const ids = items.map((item) => item.id);
    expect(new Set(ids).size, `id ซ้ำกัน: ${ids.join(", ")}`).toBe(ids.length);
  });
});
