import { useEffect } from "react";
import { useAccount } from "../../app/useAccount.js";
import AccountPanel from "./AccountPanel.jsx";
import AvatarPicker from "./AvatarPicker.jsx";
import Setting from "./Setting.jsx";
import { useUserData } from "../../context/UserDataContext.jsx";
import { useUserPreferences } from "../../context/UserPreferences.jsx";
import styles from "./SettingsPage.module.css";

export default function SettingsPage() {
  const { account, switchAccount, signOut } = useAccount();
  const { preferences, update } = useUserPreferences();
  const { contents, storage, loadContents } = useUserData();
  useEffect(() => {
    void loadContents();
  }, [loadContents]);
  return (
    <>
      <h1 className="page-heading">Account Settings</h1>
      <div className={styles.layout}>
        <AccountPanel
          account={account}
          contents={contents}
          storage={storage}
          onSwitchAccount={switchAccount}
          onSignOut={signOut}
        />
        <AvatarPicker account={account} />
        <div className={styles.list}>
          <Setting
            title="Appearance"
            label="Theme"
            help="System follows your device's light or dark setting."
            value={preferences.theme}
            onChange={(value) => update("theme", value)}
            options={[
              ["system", "System"],
              ["light", "Light"],
              ["dark", "Dark"],
            ]}
          />
          <Setting
            title="Motion"
            help="Controls animations. System follows your device's reduced motion setting."
            value={preferences.motion}
            onChange={(value) => update("motion", value)}
            options={[
              ["system", "System"],
              ["reduce", "Reduced"],
              ["full", "Full"],
            ]}
          />
          <Setting
            title="Clock format"
            help="How times of day are written."
            value={preferences.clock}
            onChange={(value) => update("clock", value)}
            options={[
              ["24", "24-hour"],
              ["12", "12-hour"],
            ]}
          />
          <Setting
            title="Timestamps"
            label="Timestamp display"
            help="Relative shows how long ago a file was added. Exact shows the date and time."
            value={preferences.timestamps}
            onChange={(value) => update("timestamps", value)}
            options={[
              ["relative", "Relative"],
              ["exact", "Exact"],
            ]}
          />
        </div>
      </div>
    </>
  );
}
