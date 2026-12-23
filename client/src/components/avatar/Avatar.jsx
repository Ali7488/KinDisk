import { usePicture } from "../../context/UserContext.jsx";
import { initials } from "../../utils/account.js";

export default function Avatar({ account }) {
  const [picture] = usePicture();
  return picture ? <img src={picture} alt="" /> : initials(account);
}
