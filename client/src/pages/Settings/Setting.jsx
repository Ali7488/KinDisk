import Help from "../../components/feedback/Help.jsx";

export default function Setting({ title, label = title, value, onChange, options, help }) {
  return (
    <section className="setting">
      <div className="section-heading">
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
