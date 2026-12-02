import React from 'react';
import{createRoot}from'react-dom/client';
import App from './app/App';
import AnalyticsConsent from './AnalyticsConsent';
createRoot(document.getElementById('root')).render(<React.StrictMode><><App/></><AnalyticsConsent/></React.StrictMode>);
