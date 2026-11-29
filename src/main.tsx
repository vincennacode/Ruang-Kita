import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { SettingsProvider } from './context/SettingsContext';
import { ProgressProvider } from './context/ProgressContext';
import { MaterialsProvider } from './context/MaterialsContext';
import { IceSettingsProvider } from './context/IceSettingsContext';
import { LmsProvider } from './lms/LmsContext';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SettingsProvider>
      <ProgressProvider>
        <MaterialsProvider>
          <IceSettingsProvider>
            <LmsProvider>
              <App />
            </LmsProvider>
          </IceSettingsProvider>
        </MaterialsProvider>
      </ProgressProvider>
    </SettingsProvider>
  </StrictMode>,
);
