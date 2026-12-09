import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import {ThemeProvider} from './context/ThemeContext.tsx';
import {BrandingProvider} from './context/BrandingContext.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <ThemeProvider>
    <BrandingProvider>
      <App />
    </BrandingProvider>
  </ThemeProvider>
);
