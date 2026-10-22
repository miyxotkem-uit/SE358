/** Hợp đồng hiển thị, không phải response DTO nghiệp vụ. */
export interface ResponsiveImage {
  desktop: string;
  mobile: string;
  alt: string;
}

export interface ShiftSelection {
  campaignId: string;
  shiftId: string;
}

export type SelectShiftHandler = (selection: ShiftSelection) => void;
