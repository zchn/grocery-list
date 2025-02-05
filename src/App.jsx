import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './components/Home';
import GroceryList from './components/GroceryList';

function App() {
  return (
    <Router>
      <div className="min-h-screen">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/list/:listId" element={<GroceryList />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
