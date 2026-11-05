import { useNavigate } from "react-router-dom";
import { shiftRegistrationPath } from "@/routes/paths";
import type { SelectShiftHandler } from "@/types/ui";
/** HM5 dùng callback này từ ShiftCard; không gửi command trong card. */
export function useSelectRegistrationShift(): SelectShiftHandler {
  const navigate = useNavigate();
  return (selection) =>
    navigate(shiftRegistrationPath(selection.campaignId, selection.shiftId));
}
