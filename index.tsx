
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);

// Check if running in Office environment
if (typeof Office !== 'undefined' && Office.onReady) {
  // Office.js'in yüklenmesini bekle (Excel add-in mode)
  Office.onReady(() => {
    root.render(
      <React.StrictMode>
        <App />
      </React.StrictMode>
    );
  });
} else {
  // Regular web browser mode
  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}
