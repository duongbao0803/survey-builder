import { Routes, Route, Navigate } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import { CircularProgress, Box } from '@mui/material';

const SurveyListPage = lazy(() => import('./pages/SurveyListPage'));
const BuilderPage = lazy(() => import('./pages/BuilderPage'));
const FillPage = lazy(() => import('./pages/FillPage'));

function Loading() {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
      <CircularProgress />
    </Box>
  );
}

export default function App() {
  return (
    <Suspense fallback={<Loading />}>
      <Routes>
        {/* Danh sách khảo sát */}
        <Route path="/" element={<SurveyListPage />} />

        {/* Tạo mới */}
        <Route path="/create" element={<BuilderPage />} />

        {/* Chỉnh sửa */}
        <Route path="/edit/:id" element={<BuilderPage />} />

        {/* Trang điền public */}
        <Route path="/fill/:id" element={<FillPage />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
