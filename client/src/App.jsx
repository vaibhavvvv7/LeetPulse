import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import { AppProvider } from './context/AppContext';
import DiagnosticsPage from './pages/DiagnosticsPage';
import OptimizerPage from './pages/OptimizerPage';
import PracticePage from './pages/PracticePage';
import RevisionsPage from './pages/RevisionsPage';

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<DiagnosticsPage />} />
            <Route path="/practice" element={<PracticePage />} />
            <Route path="/optimizer" element={<OptimizerPage />} />
            <Route path="/revisions" element={<RevisionsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}
