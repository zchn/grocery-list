import { useNavigate } from 'react-router-dom';
import { ref, push } from 'firebase/database';
import { db } from '../services/firebase';

export default function Home() {
  const navigate = useNavigate();

  const createNewList = async () => {
    const listsRef = ref(db, 'lists');
    const newListRef = push(listsRef);
    await push(newListRef, {
      name: 'First Item',
      completed: false,
    });
    navigate(`/list/${newListRef.key}`);
  };

  return (
    <div className="max-w-md mx-auto p-4 text-center">
      <h1 className="text-3xl font-bold mb-8">Grocery List App</h1>
      <button
        onClick={createNewList}
        className="bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        Create New List
      </button>
    </div>
  );
}