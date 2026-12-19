import { Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import AuthPage from './pages/AuthPage';
import HistoryPage from './pages/HistoryPage';
import HomePage from './pages/HomePage';
import WordFormPage from './pages/WordFormPage';
import WordsPage from './pages/WordsPage';

const protect = (page) => <ProtectedRoute>{page}</ProtectedRoute>;

export default function App() {
  return (
    <>
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<AuthPage key="login" mode="login" />} />
          <Route path="/signup" element={<AuthPage key="signup" mode="signup" />} />
          <Route path="/words" element={protect(<WordsPage />)} />
          <Route path="/words/new" element={protect(<WordFormPage key="new" />)} />
          <Route path="/words/:id/edit" element={protect(<WordFormPage key="edit" />)} />
          <Route path="/history" element={protect(<HistoryPage />)} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  );
}
