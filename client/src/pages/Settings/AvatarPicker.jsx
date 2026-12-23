import { useRef, useState } from "react";
import Help from "../../components/feedback/Help.jsx";
import { usePicture } from "../../context/UserContext.jsx";
import { AVATARS, UPLOAD_TYPES, uploadError } from "../../utils/avatars.js";
import { initials } from "../../utils/account.js";
import styles from "./AvatarPicker.module.css";

export default function AvatarPicker({ account }) {
  const [picture, setPicture] = usePicture();
  // The last upload stays on offer after picking something else.
  const [upload, setUpload] = useState(() => (picture?.startsWith("data:image/") ? picture : null));
  const [error, setError] = useState("");
  const input = useRef(null);
  function choose(event) {
    const file = event.target.files[0];
    event.target.value = "";
    if (!file) return;
    const problem = uploadError(file);
    setError(problem);
    if (problem) return;
    const reader = new FileReader();
    reader.onload = () => {
      setUpload(reader.result);
      setPicture(reader.result);
    };
    reader.onerror = () => setError("That picture could not be read.");
    reader.readAsDataURL(file);
  }
  const options = [
    { name: "Initials", src: null },
    ...AVATARS,
    ...(upload ? [{ name: "Your photo", src: upload }] : []),
  ];
  return (
    <section className={styles.picker} aria-labelledby="picture-title">
      <div className={styles.title}>
        <h2 id="picture-title">Profile picture</h2>
        <Help topic="profile picture">Not saved yet: it resets when the page is reloaded.</Help>
      </div>
      <div className={styles.options}>
        {options.map(({ name, src }) => (
          <button
            key={name}
            type="button"
            className={styles.option}
            aria-label={name}
            aria-pressed={picture === src}
            title={name}
            onClick={() => setPicture(src)}
          >
            {src ? <img src={src} alt="" /> : initials(account)}
          </button>
        ))}
        <button type="button" className="secondary-button" onClick={() => input.current.click()}>
          Upload photo
        </button>
        <input
          ref={input}
          type="file"
          hidden
          aria-label="Upload a profile picture"
          accept={UPLOAD_TYPES.join(",")}
          onChange={choose}
        />
      </div>
      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}
