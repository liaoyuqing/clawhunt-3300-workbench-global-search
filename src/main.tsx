import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import 'tdesign-react/es/style/index.css';
import './styles.css';
import { AppRoutes } from './AppRoutes';

async function enableMocking() {
  if (import.meta.env.VITE_USE_MOCK === 'false') return;
  const { worker } = await import('./mocks/browser');
  await worker.start({ onUnhandledRequest: 'bypass', quiet: true });
}

void enableMocking()
  .catch((error: unknown) => {
    // mock 启动失败不应让整页空白：降级为直连真实接口。
    console.warn('[msw] mock 服务未能启动，改用真实接口', error);
  })
  .then(() => {
  const container = document.getElementById('root');
  if (!container) throw new Error('缺少 #root 挂载点');
    createRoot(container).render(
      <StrictMode>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </StrictMode>,
    );
  });
