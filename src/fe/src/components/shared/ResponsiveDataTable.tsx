import type { Key, ReactNode } from "react";
import { ResourceState } from "./ResourceState";

export interface DataColumn<Row> {
  key: string;
  title: string;
  render: (row: Row) => ReactNode;
}

export interface ResponsiveDataTableProps<Row> {
  caption: string;
  rows: readonly Row[];
  columns: readonly DataColumn<Row>[];
  getRowKey: (row: Row) => Key;
  renderCard: (row: Row) => ReactNode;
  status: "loading" | "error" | "ready";
  filtered?: boolean;
  errorMessage?: string;
  onRetry?: () => void;
  onReset?: () => void;
}

/** Nhận cùng snapshot cho table/card; không tự tải, lọc hoặc phân trang. */
export function ResponsiveDataTable<Row>({
  caption,
  rows,
  columns,
  getRowKey,
  renderCard,
  status,
  filtered,
  errorMessage,
  onRetry,
  onReset,
}: ResponsiveDataTableProps<Row>) {
  if (status !== "ready")
    return (
      <ResourceState status={status} message={errorMessage} onRetry={onRetry} />
    );
  if (rows.length === 0)
    return (
      <ResourceState
        status={filtered ? "no-results" : "empty"}
        onReset={onReset}
      />
    );
  return (
    <>
      <div className="hidden overflow-x-auto rounded-xl border bg-background md:block">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">{caption}</caption>
          <thead className="bg-surface">
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  className="px-4 py-3 font-semibold"
                >
                  {column.title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={getRowKey(row)} className="border-t">
                {columns.map((column) => (
                  <td key={column.key} className="px-4 py-4 align-top">
                    {column.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul aria-label={caption} className="grid gap-4 md:hidden">
        {rows.map((row) => (
          <li
            key={getRowKey(row)}
            className="min-w-0 rounded-xl border bg-background p-4 wrap-anywhere"
          >
            {renderCard(row)}
          </li>
        ))}
      </ul>
    </>
  );
}
