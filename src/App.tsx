import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { PensionStoreProvider } from './store/PensionStore';
import { WalletProvider } from './store/WalletStore';
import { ToastProvider } from './components/Toast';
import Landing from './pages/Landing';
import WorkerDashboard from './pages/WorkerDashboard';
import PlatformDashboard from './pages/PlatformDashboard';
import Documentation from './pages/Documentation';

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <PensionStoreProvider>
          <WalletProvider>
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/documentation" element={<Documentation />} />
              <Route path="/worker" element={<WorkerDashboard />} />
              <Route path="/platform" element={<PlatformDashboard />} />
              <Route path="*" element={<Landing />} />
            </Routes>
          </WalletProvider>
        </PensionStoreProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
