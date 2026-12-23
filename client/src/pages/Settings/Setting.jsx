import Help from "../../components/feedback/Help.jsx";
import styles from "./Setting.module.css";

export default function Setting({ title, label = title, value, onChange, options, help }) {
  return (
    <section className={styles.setting}>
      <div className={styles.heading}>
        <h2>{title}</h2>
        <Help topic={title.toLowerCase()}>{help}</Help>
      </div>
      <select aria-label={label} value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map(([option, text]) => (
          <option key={option} value={option}>
            {text}
          </option>
        ))}
      </select>
    </section>
  );
}
