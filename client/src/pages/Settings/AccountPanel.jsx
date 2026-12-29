import Icon from "../../components/icons/Icon.jsx";
import { formatBytes } from "../../utils/format.js";
import Avatar from "../../components/avatar/Avatar.jsx";
import styles from "./AccountPanel.module.css";

export default function AccountPanel({ account, contents, storage, onSwitchAccount, onSignOut }) {
  const { items, loading, error } = contents;
  const files = items.filter((item) => item.kind !== "Folder").length;
  const known = !loading && !error;
  const stats = [
    ["Files", known ? files : "—"],
    ["Folders", known ? items.length - files : "—"],
    ["Storage", storage ? `${formatBytes(storage.used)} of ${formatBytes(storage.total)}` : "—"],
  ];
  return (
    <section className="account" aria-labelledby="account-title">
      <h2 id="account-title" className="sr-only">
        Account
      </h2>
      <div className={styles.identity}>
        <span className={styles.avatar} aria-hidden="true">
          <Avatar account={account} />
        </span>
        <div>
          <p className={styles.name}>{account.username}</p>
          {account.role && <p className={styles.role}>{account.role}</p>}
        </div>
      </div>
      <div className={styles.actions}>
        <button type="button" className="secondary-button" onClick={onSwitchAccount}>
          <Icon name="shared" />
          Switch account
        </button>
        <button type="button" className="secondary-button" onClick={onSignOut}>
          <Icon name="signout" />
          Sign out
        </button>
      </div>
      <dl>
        {stats.map(([term, value]) => (
          <div key={term}>
            <dt>{term}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
