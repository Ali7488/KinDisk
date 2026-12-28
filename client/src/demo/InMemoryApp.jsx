import App from "../app/App.jsx";
import DemoDataProvider from "./DemoDataProvider.jsx";

// App running on the items it is given, without a server. Used by the demo and by tests.
export default function InMemoryApp({ authState, account, ...data }) {
  return (
    <App
      authState={authState}
      authRoutes={null}
      account={account}
      DataProvider={DemoDataProvider}
      data={data}
    />
  );
}
