import assert from "node:assert/strict";
import test from "node:test";
import { read, utils } from "xlsx";
import {
  exportFilename,
  looksLikeFormula,
  workbookBytes,
} from "./xlsx-export.ts";

const roundTrip = (rows: (string | number | null)[][]) => {
  const book = read(workbookBytes([{ name: "DS", rows }]), { type: "array" });
  return book.Sheets.DS;
};

test("ô bắt đầu bằng = + - @ vẫn là văn bản, không có công thức", () => {
  const inputs = ["=1+1", "+84 912", "-SUM(A1)", "@cmd", '=HYPERLINK("x")'];
  const sheet = roundTrip([inputs]);
  inputs.forEach((value, c) => {
    const cell = sheet[utils.encode_cell({ r: 0, c })];
    assert.equal(cell.t, "s");
    assert.equal(cell.v, value);
    assert.equal(cell.f, undefined);
    assert.equal(looksLikeFormula(value), true);
  });
});

test("số hợp lệ (kể cả âm) giữ kiểu số; ô rỗng bị bỏ", () => {
  const sheet = roundTrip([[-5, 0, 12.5, null, Number.NaN]]);
  assert.deepEqual(
    [0, 1, 2]
      .map((c) => sheet[utils.encode_cell({ r: 0, c })])
      .map((x) => [x.t, x.v]),
    [
      ["n", -5],
      ["n", 0],
      ["n", 12.5],
    ],
  );
  assert.equal(sheet["D1"], undefined);
  assert.equal(sheet["E1"].t, "s");
});

test("đủ hàng, không bị cắt", () => {
  const rows = Array.from({ length: 1500 }, (_, i) => [`TNV ${i}`, i]);
  const sheet = roundTrip(rows);
  assert.equal(utils.sheet_to_json(sheet, { header: 1 }).length, 1500);
});

test("tên tệp kèm thời điểm, bỏ ký tự cấm", () => {
  assert.equal(
    exportFilename("dang-ky/MHX 2026", "2026-11-18T08:30:15.123Z"),
    "dang-ky-MHX-2026_2026-11-18T08-30-15Z.xlsx",
  );
});
