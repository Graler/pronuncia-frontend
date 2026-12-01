import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import { createDependencies } from './main/composition-root';
import { App } from './presentation/app';

const dependencies = createDependencies(import.meta.env.VITE_API_URL ?? 'http://localhost:3333');

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App {...dependencies} />
  </StrictMode>,
);
