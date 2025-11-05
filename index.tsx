
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

// Support both WordPress and standalone deployments
const rootElement = document.getElementById('content-forge-ai-root') || document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
