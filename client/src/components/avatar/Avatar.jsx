import { usePicture } from "../../context/UserContext.jsx";
import { initials } from "../../utils/account.js";

// The chosen picture, or the account's initials. The parent supplies the circle.
export default function Avatar({ account }) {
  const [picture] = usePicture();
  return picture ? <img src={picture} alt="" /> : initials(account);
}
