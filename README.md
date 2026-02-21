# xiloryx-log-react

React error monitoring for [Xiloryx Log](https://log.xiloryx.fr) — capture JS errors automatically and send them to your dashboard.

## Installation

```bash
npm install xiloryx-log-react
# or
yarn add xiloryx-log-react
```

## Quick Start

Wrap your app with `XiloryxProvider` using your project's **public key** (found in Project Settings → JS Public Key).

```tsx
import { XiloryxProvider, ErrorBoundary } from 'xiloryx-log-react';

function App() {
  return (
    <XiloryxProvider
      publicKey="xlx_pub_your_key_here"
      options={{
        environment: 'production',
        release: '1.0.0',
      }}
    >
      <ErrorBoundary fallback={<p>Something went wrong.</p>}>
        <YourApp />
      </ErrorBoundary>
    </XiloryxProvider>
  );
}
```

That's it. Uncaught errors and unhandled promise rejections are automatically captured.

## Manual capture

```tsx
import { useXiloryx } from 'xiloryx-log-react';

function MyComponent() {
  const { captureError } = useXiloryx();

  const handleClick = async () => {
    try {
      await riskyOperation();
    } catch (err) {
      captureError(err, { action: 'riskyOperation' });
    }
  };

  return <button onClick={handleClick}>Run</button>;
}
```

## Options

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `publicKey` | `string` | required | Your project's public key (`xlx_pub_...`) |
| `options.endpoint` | `string` | `https://log.xiloryx.fr/api/js-errors` | Custom API endpoint |
| `options.environment` | `string` | `undefined` | e.g. `'production'`, `'staging'` |
| `options.release` | `string` | `undefined` | Your app version e.g. `'1.2.3'` |
| `options.captureGlobalErrors` | `boolean` | `true` | Capture `window.onerror` events |
| `options.captureUnhandledRejections` | `boolean` | `true` | Capture unhandled promise rejections |
| `options.beforeSend` | `(payload) => payload \| null` | `undefined` | Filter or modify payloads before sending. Return `null` to discard. |

## Security

The public key (`xlx_pub_...`) is **write-only** — it can only submit errors, never read data.
You can restrict which domains can use your key via **Allowed Origins** in Project Settings.

## License

MIT
