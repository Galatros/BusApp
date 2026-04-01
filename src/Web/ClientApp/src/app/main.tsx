import 'leaflet/dist/leaflet.css';
import './styles/index.css';

import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';

import { App } from './App';

const baseUrl = document.querySelector('base')?.getAttribute('href') ?? '/';
const container = document.getElementById('root');

if (!container) {
  throw new Error('Root container was not found.');
}

ReactDOM.createRoot(container).render(
  <React.StrictMode>
    <BrowserRouter basename={baseUrl}>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
