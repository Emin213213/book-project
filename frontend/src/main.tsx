import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './app/styles/variables.css';
import './app/styles/reset.css';
import App from './app/App.tsx';
import { useUserStore } from './modules/user/model/useUserStore';
import { configureApiClient } from './shared/api/apiClient';
import { USERS_LIST_PATH } from './app/config/adminNavigation';
import { queryClient } from './app/providers/queryClient';

const disconnectApiClient = configureApiClient(
  () => useUserStore.getState().accessToken,
  () => {
    const { adminSession, endSession } = useUserStore.getState();
    endSession();
    queryClient.clear();
    if (adminSession) {
      // Перезагрузка сбрасывает формы, где остались данные пользователя
      window.location.assign(USERS_LIST_PATH);
    }
  },
);
import.meta.hot?.dispose(disconnectApiClient);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
