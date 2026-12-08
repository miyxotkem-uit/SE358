import {
  CAMPAIGN_IMAGE_MAX_BYTES,
  CAMPAIGN_IMAGE_TYPES,
  type Hm3Service,
} from "./contracts.ts";

export const IMAGE_PICK_ERROR = "Chọn ảnh JPEG, PNG hoặc WebP, tối đa 1 MB.";

/** Trả câu lỗi nếu tệp sai loại hoặc quá 1 MB, ngược lại trả chuỗi rỗng. */
export function imageProblem(file: { type: string; size: number }) {
  return CAMPAIGN_IMAGE_TYPES.includes(file.type) &&
    file.size <= CAMPAIGN_IMAGE_MAX_BYTES
    ? ""
    : IMAGE_PICK_ERROR;
}

/**
 * Lưu hoặc xoá ảnh sau khi thông tin chiến dịch đã lưu.
 * Không ném lỗi: trả câu báo nối vào thông báo thành công, để lỗi ảnh không làm mất phần thông tin đã lưu.
 */
export async function persistCampaignImage<F>(
  service: Pick<Hm3Service, "saveCampaignImage" | "removeCampaignImage">,
  id: string,
  change: { image: F | null; remove: boolean },
  read: (file: F) => Promise<string>,
): Promise<string> {
  try {
    if (change.image) await service.saveCampaignImage(id, await read(change.image));
    else if (change.remove) await service.removeCampaignImage(id);
    return "";
  } catch (cause) {
    return ` Ảnh chưa được lưu (${cause instanceof Error ? cause.message : "lỗi kết nối"}); mở Chỉnh sửa thông tin để chọn lại ảnh.`;
  }
}
