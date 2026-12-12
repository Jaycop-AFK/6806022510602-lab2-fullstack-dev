// @vitest-environment jsdom
// เทสหน้าจอ (ให้ไว้ ห้ามแก้ไฟล์นี้)
// โหลด src/ui/main.ts ในหน้าจำลอง แล้วกดปุ่มจริง ๆ
// ชื่อกลุ่มบอก checkpoint: CP5 = render, CP6 = event
import { beforeEach, describe, expect, test, vi } from "vitest";

const PAGE = `
  <p id="developer">ผู้พัฒนา: ทดสอบ</p>
  <form id="add-form">
    <input id="new-name" name="name" />
    <button type="submit">เพิ่ม</button>
  </form>
  <p id="message" role="alert" hidden></p>
  <p id="summary"></p>
  <ul id="equipment-list"></ul>
`;

// ดึง element ที่ต้องมี ถ้าไม่เจอให้ error ที่อ่านรู้เรื่อง
function find(selector: string): HTMLElement {
  const el = document.querySelector(selector);
  if (!(el instanceof HTMLElement)) throw new Error(`ไม่พบ ${selector}`);
  return el;
}

function rows(): string[] {
  return [...document.querySelectorAll("#equipment-list li")].map((li) => li.textContent ?? "");
}

function row(name: string): HTMLElement {
  const li = [...document.querySelectorAll<HTMLElement>("#equipment-list li")].find((el) =>
    (el.textContent ?? "").includes(name),
  );
  if (li === undefined) throw new Error(`ไม่พบรายการ "${name}" ใน #equipment-list`);
  return li;
}

// กดปุ่มของอุปกรณ์ id นี้ ถ้าไม่มีปุ่มนั้นให้ error ที่บอกว่าขาดอะไร
function press(action: "borrow" | "return" | "remove", id: number): void {
  const button = document.querySelector(
    `#equipment-list button[data-action="${action}"][data-id="${id}"]`,
  );
  if (!(button instanceof HTMLButtonElement)) {
    throw new Error(`ไม่พบปุ่ม data-action="${action}" data-id="${id}" ใน #equipment-list`);
  }
  button.click();
}

// พิมพ์ชื่อแล้วส่งฟอร์ม และบอกว่า submit ถูก preventDefault ไหม
function submitName(name: string): boolean {
  const input = find("#new-name");
  if (!(input instanceof HTMLInputElement)) throw new Error("#new-name ต้องเป็น <input>");
  input.value = name;
  const event = new Event("submit", { bubbles: true, cancelable: true });
  find("#add-form").dispatchEvent(event);
  return event.defaultPrevented;
}

function messageText(): string {
  const message = find("#message");
  return message.hidden ? "" : (message.textContent ?? "").trim();
}

let initialMessage = "";

beforeEach(async () => {
  document.body.innerHTML = PAGE;
  // เริ่ม main.ts ใหม่ทุกเทส (ข้อมูลกลับเป็นค่าเริ่มต้น)
  vi.resetModules();
  await import("../src/ui/main");
  initialMessage = messageText();
});

describe("CP5 render", () => {
  test("แสดงอุปกรณ์ครบ 4 ชิ้นเป็น <li>", () => {
    expect(rows(), "ต้องมี <li> ครบ 4 รายการใน #equipment-list").toHaveLength(4);
    const text = rows().join("|");
    for (const name of ["กล้อง", "โปรเจกเตอร์", "ไมโครโฟน", "ขาตั้งกล้อง"]) {
      expect(text).toContain(name);
    }
  });

  test("ชิ้นที่ว่างมีปุ่ม ยืม ชิ้นที่ถูกยืมมีปุ่ม คืน และทุกชิ้นมีปุ่ม ลบ", () => {
    const camera = row("กล้อง");
    expect(camera.textContent).toContain("ว่าง");
    expect(camera.querySelector('button[data-action="borrow"]')?.textContent).toContain("ยืม");

    const projector = row("โปรเจกเตอร์");
    expect(projector.textContent).toContain("อาจารย์");
    expect(projector.querySelector('button[data-action="return"]')?.textContent).toContain("คืน");

    for (const li of document.querySelectorAll("#equipment-list li")) {
      expect(li.querySelector('button[data-action="remove"]'), "ทุกแถวต้องมีปุ่มลบ").not.toBeNull();
    }
  });

  test("ปุ่มทุกปุ่มมี data-id ตรงกับ id ของอุปกรณ์", () => {
    const ids = [...document.querySelectorAll<HTMLButtonElement>("#equipment-list button")].map(
      (b) => b.dataset.id,
    );
    expect(new Set(ids)).toEqual(new Set(["1", "2", "3", "4"]));
  });

  test("summary บอกจำนวนทั้งหมดและจำนวนที่ว่าง", () => {
    const summary = find("#summary").textContent ?? "";
    expect(summary).toMatch(/4/);
    expect(summary).toMatch(/ว่าง\s*2/);
  });
});

describe("CP6 event", () => {
  test("ฟอร์มเพิ่ม: เพิ่มรายการ ตัดช่องว่าง ล้างช่องกรอก และ preventDefault", () => {
    const prevented = submitName("  แท็บเล็ต ");
    expect(prevented, "ต้องเรียก event.preventDefault() ไม่อย่างนั้นหน้าจะรีโหลด").toBe(true);
    expect(rows()).toHaveLength(5);
    expect(row("แท็บเล็ต").textContent).not.toContain("  แท็บเล็ต");
    const input = find("#new-name");
    expect(input instanceof HTMLInputElement && input.value, "เพิ่มแล้วต้องล้างช่องกรอก").toBe("");
  });

  test("ชื่อว่าง: ไม่เพิ่มรายการ และแสดงข้อความบนหน้าจอ", () => {
    submitName("   ");
    expect(rows()).toHaveLength(4);
    const text = messageText();
    expect(text, "ต้องแสดงข้อความ error ใน #message").not.toBe("");
    expect(text).not.toBe(initialMessage);
  });

  test("ชื่อที่เป็น HTML แสดงเป็นข้อความ ไม่ฝังเป็น element (XSS)", () => {
    submitName("<img src=x onerror=alert(1)>");
    expect(document.querySelectorAll("#equipment-list img"), "ห้ามใช้ innerHTML กับชื่อ").toHaveLength(0);
    expect(rows().join("|")).toContain("<img src=x onerror=alert(1)>");
  });

  test("กดยืม: ชิ้นนั้นเป็นของก้อง และเปลี่ยนเป็นปุ่ม คืน", () => {
    press("borrow", 1);
    const camera = row("กล้อง");
    expect(camera.textContent).toContain("ก้อง");
    expect(camera.querySelector('button[data-action="return"]')).not.toBeNull();
    expect(camera.querySelector('button[data-action="borrow"]')).toBeNull();
    expect(find("#summary").textContent).toMatch(/ว่าง\s*1/);
  });

  test("ปุ่มที่ render ใหม่ยังกดได้ (ยืมแล้วคืนชิ้นเดิม)", () => {
    press("borrow", 1);
    press("return", 1);
    const camera = row("กล้อง");
    expect(camera.textContent).toContain("ว่าง");
    expect(camera.textContent).not.toContain("ก้อง");
  });

  test("กดคืนชิ้นที่อาจารย์ยืม: กลับเป็นว่าง", () => {
    press("return", 2);
    expect(row("โปรเจกเตอร์").textContent).toContain("ว่าง");
  });

  test("กดลบ: รายการหาย และ id ใหม่ไม่ซ้ำกับของเดิม", () => {
    press("remove", 3);
    expect(rows()).toHaveLength(3);
    submitName("แท็บเล็ต");
    const ids = [...document.querySelectorAll<HTMLButtonElement>('#equipment-list button[data-action="remove"]')].map(
      (b) => b.dataset.id,
    );
    expect(new Set(ids).size, `id ซ้ำกัน: ${ids.join(", ")}`).toBe(ids.length);
  });

  test("ยืมชิ้นที่ 4: ขึ้นข้อความ ไม่ยืมเพิ่ม และหน้าไม่ค้าง", () => {
    submitName("แท็บเล็ต"); // id 5
    submitName("ลำโพง"); // id 6
    press("borrow", 1);
    press("borrow", 3);
    press("borrow", 5);
    expect(messageText(), "ยืมสำเร็จต้องซ่อนข้อความเก่า").toBe("");
    press("borrow", 6);
    expect(messageText(), "ยืมเกิน 3 ชิ้นต้องแสดงข้อความ").not.toBe("");
    const mine = rows().filter((text) => text.includes("ก้อง"));
    expect(mine).toHaveLength(3);
    expect(row("ลำโพง").textContent).toContain("ว่าง");
    // กดอย่างอื่นต่อได้ ไม่ค้าง
    press("return", 1);
    expect(messageText()).toBe("");
  });
});
