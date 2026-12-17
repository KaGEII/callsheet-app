import { Routes, Route } from 'react-router-dom';

import Dashboard from './pages/Dashboard';
import CreateSheet from './pages/CreateSheet';
import EditSheet from './pages/EditSheet';
import ViewSheet from './pages/ViewSheet';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/create" element={<CreateSheet />} />
      <Route path="/edit/:id" element={<EditSheet />} />
      <Route path="/sheet/:id" element={<ViewSheet />} />
    </Routes>
  );
}

export default App;