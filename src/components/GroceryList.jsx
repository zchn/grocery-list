import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ref, onValue, push, remove, update } from 'firebase/database';
import { db } from '../services/firebase';
import { CheckCircleIcon, TrashIcon, PlusIcon, HomeIcon, ClipboardIcon } from '@heroicons/react/24/outline';

export default function GroceryList() {
  const { listId } = useParams();
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [newItem, setNewItem] = useState('');
  const [copied, setCopied] = useState(false);

  const copyUrl = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  useEffect(() => {
    const listRef = ref(db, `lists/${listId}`);
    const unsubscribe = onValue(listRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const itemsArray = Object.entries(data).map(([id, value]) => ({
          id,
          ...value,
        }));
        setItems(itemsArray);
      } else {
        setItems([]);
      }
    });

    return () => unsubscribe();
  }, [listId]);

  const addItem = (e) => {
    e.preventDefault();
    if (!newItem.trim()) return;

    const listRef = ref(db, `lists/${listId}`);
    push(listRef, {
      name: newItem.trim(),
      completed: false,
    });
    setNewItem('');
  };

  const toggleItem = (itemId, completed) => {
    const itemRef = ref(db, `lists/${listId}/${itemId}`);
    update(itemRef, { completed: !completed });
  };

  const deleteItem = (itemId) => {
    const itemRef = ref(db, `lists/${listId}/${itemId}`);
    remove(itemRef);
  };

  return (
    <div className="max-w-md mx-auto p-4">
      <div className="flex justify-between items-center mb-4">
        <div className="flex gap-2">
          <button
            onClick={() => navigate('/')}
            className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-500 flex items-center gap-2"
            data-testid="home-button"
          >
            <HomeIcon className="h-5 w-5" />
            Home
          </button>
          <button
            onClick={copyUrl}
            className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-500 flex items-center gap-2"
            data-testid="copy-url-button"
          >
            <ClipboardIcon className="h-5 w-5" />
            {copied ? 'Copied!' : 'Copy URL'}
          </button>
        </div>
      </div>
      <form onSubmit={addItem} className="flex gap-2 mb-4">
        <input
          type="text"
          value={newItem}
          onChange={(e) => setNewItem(e.target.value)}
          placeholder="Add new item..."
          className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          type="submit"
          className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <PlusIcon className="h-5 w-5" />
        </button>
      </form>

      <ul className="space-y-2">
        {items.map((item) => (
          <li
            key={item.id}
            className="flex items-center justify-between p-3 bg-white rounded-lg shadow"
          >
            <div className="flex items-center gap-3">
              <button
                onClick={() => toggleItem(item.id, item.completed)}
                className={`h-6 w-6 ${
                  item.completed ? 'text-green-500' : 'text-gray-300'
                }`}
                data-testid="toggle-item"
              >
                <CheckCircleIcon />
              </button>
              <span
                className={`${
                  item.completed ? 'line-through text-gray-400' : ''
                }`}
              >
                {item.name}
              </span>
            </div>
            <button
              onClick={() => deleteItem(item.id)}
              className="text-red-500 hover:text-red-600"
              data-testid="delete-item"
            >
              <TrashIcon className="h-5 w-5" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}