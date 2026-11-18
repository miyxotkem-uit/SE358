import { utils, write, type WorkBook, type WorkSheet } from "xlsx";

export type CellValue = string | number | null | undefined;
export interface SheetInput {
  name: string;
  rows: readonly (readonly CellValue[])[];
}

/** Ký tự đầu khiến Excel/Sheets có thể hiểu ô là công thức (OWASP CSV injection). */
const FORMULA_START = /^[=+\-@\t\r]/;
export const looksLikeFormula = (value: string) => FORMULA_START.test(value);

/**
 * Chống formula injection: mọi chữ ghi kiểu chuỗi `t: "s"` và không bao giờ gán `f`,
 * nên "=1+1", "@x", "-5" do người dùng nhập vẫn là văn bản, giữ nguyên nội dung (không chèn dấu ').
 * Chỉ số hữu hạn ghi kiểu số `t: "n"` để số âm hợp lệ không bị biến dạng.
 */
export function sheetFromRows(rows: SheetInput["rows"]): WorkSheet {
  const sheet: WorkSheet = {};
  let maxCol = 0;
  rows.forEach((row, r) => {
    maxCol = Math.max(maxCol, row.length);
    row.forEach((value, c) => {
      if (value === null || value === undefined || value === "") return;
      sheet[utils.encode_cell({ r, c })] =
        typeof value === "number" && Number.isFinite(value)
          ? { t: "n", v: value }
          : { t: "s", v: String(value) };
    });
  });
  sheet["!ref"] = utils.encode_range({
    s: { r: 0, c: 0 },
    e: { r: Math.max(rows.length - 1, 0), c: Math.max(maxCol - 1, 0) },
  });
  return sheet;
}

export function buildWorkbook(sheets: readonly SheetInput[]): WorkBook {
  const book = utils.book_new();
  for (const sheet of sheets)
    utils.book_append_sheet(book, sheetFromRows(sheet.rows), sheet.name);
  return book;
}

export function workbookBytes(sheets: readonly SheetInput[]): Uint8Array {
  return write(buildWorkbook(sheets), { type: "array", bookType: "xlsx" });
}

/** Tải tệp ngay trên trình duyệt; không lưu file lên máy chủ hay link công khai. */
export function downloadWorkbook(
  filename: string,
  sheets: readonly SheetInput[],
) {
  const blob = new Blob([workbookBytes(sheets) as BlobPart], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

/** Tên tệp an toàn cho mọi hệ điều hành, kèm mốc thời gian dữ liệu. */
export function exportFilename(prefix: string, instant: string) {
  const stamp = instant.replace(/\.\d+/, "").replace(/[:]/g, "-");
  return `${prefix.replace(/[^\p{L}\p{N}_-]+/gu, "-")}_${stamp}.xlsx`;
}
