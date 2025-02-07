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
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [processingItems, setProcessingItems] = useState(new Set());

  const copyUrl = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  useEffect(() => {
    setIsLoading(true);
    setError(null);
    
    const listRef = ref(db, `lists/${listId}`);
    const unsubscribe = onValue(
      listRef,
      (snapshot) => {
        try {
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
          setIsLoading(false);
        } catch (err) {
          setError('Error loading grocery list: ' + err.message);
          setIsLoading(false);
        }
      },
      (error) => {
        setError('Database error: ' + error.message);
        setIsLoading(false);
      }
    );

    return () => unsubscribe();
  }, [listId]);

  const addItem = async (e) => {
    e.preventDefault();
    if (!newItem.trim() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const listRef = ref(db, `lists/${listId}`);
      await push(listRef, {
        name: newItem.trim(),
        completed: false,
      });
      setNewItem('');
    } catch (err) {
      setError('Error adding item: ' + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleItem = async (itemId, completed) => {
    if (processingItems.has(itemId)) return;
    
    setProcessingItems(prev => new Set([...prev, itemId]));
    try {
      const itemRef = ref(db, `lists/${listId}/${itemId}`);
      await update(itemRef, { completed: !completed });
    } catch (err) {
      setError('Error updating item: ' + err.message);
    } finally {
      setProcessingItems(prev => {
        const next = new Set(prev);
        next.delete(itemId);
        return next;
      });
    }
  };

  const deleteItem = async (itemId) => {
    if (processingItems.has(itemId)) return;

    setProcessingItems(prev => new Set([...prev, itemId]));
    try {
      const itemRef = ref(db, `lists/${listId}/${itemId}`);
      await remove(itemRef);
    } catch (err) {
      setError('Error deleting item: ' + err.message);
    } finally {
      setProcessingItems(prev => {
        const next = new Set(prev);
        next.delete(itemId);
        return next;
      });
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-md mx-auto p-4 text-center">
        <div className="animate-pulse">Loading grocery list...</div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto p-4">
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4" role="alert">
          <span className="block sm:inline">{error}</span>
          <button 
            className="absolute top-0 right-0 px-4 py-3"
            onClick={() => setError(null)}
          >
            <span className="sr-only">Dismiss</span>
            <span className="text-xl">&times;</span>
          </button>
        </div>
      )}
      <header className="flex justify-between items-center mb-4">
        <nav className="flex gap-2" aria-label="Navigation">
          <button
            onClick={() => navigate('/')}
            className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-500 flex items-center gap-2 transition-colors"
            data-testid="home-button"
            aria-label="Return to home"
          >
            <HomeIcon className="h-5 w-5" aria-hidden="true" />
            <span>Home</span>
          </button>
          <button
            onClick={copyUrl}
            className={`${
              copied ? 'bg-green-500 hover:bg-green-600' : 'bg-gray-500 hover:bg-gray-600'
            } text-white px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-500 flex items-center gap-2 transition-colors`}
            data-testid="copy-url-button"
            aria-label={copied ? 'URL copied to clipboard' : 'Copy list URL to clipboard'}
          >
            {copied ? (
              <>
                <CheckCircleIcon className="h-5 w-5" aria-hidden="true" />
                <span>Copied!</span>
              </>
            ) : (
              <>
                <ClipboardIcon className="h-5 w-5" aria-hidden="true" />
                <span>Copy URL</span>
              </>
            )}
          </button>
        </nav>
      </header>
      <form onSubmit={addItem} className="flex gap-2 mb-4" aria-label="Add grocery item">
        <input
          type="text"
          value={newItem}
          onChange={(e) => setNewItem(e.target.value)}
          placeholder="Add new item..."
          className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          disabled={isSubmitting}
          aria-label="New item name"
        />
        <button
          type="submit"
          className={`${
            isSubmitting ? 'bg-blue-400' : 'bg-blue-500 hover:bg-blue-600'
          } text-white px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors`}
          disabled={isSubmitting}
          aria-label="Add item"
        >
          {isSubmitting ? (
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
          ) : (
            <PlusIcon className="h-5 w-5" />
          )}
        </button>
      </form>

      <ul className="space-y-2" role="list" aria-label="Grocery items">
        {items.map((item) => (
          <li
            key={item.id}
            className="flex items-center justify-between p-3 bg-white rounded-lg shadow"
          >
            <div className="flex items-center gap-3">
              <button
                onClick={() => toggleItem(item.id, item.completed)}
                className={`h-6 w-6 transition-colors ${
                  item.completed ? 'text-green-500' : 'text-gray-300'
                } ${processingItems.has(item.id) ? 'opacity-50' : 'hover:text-green-600'}`}
                disabled={processingItems.has(item.id)}
                aria-label={`Mark ${item.name} as ${item.completed ? 'incomplete' : 'complete'}`}
                data-testid="toggle-item"
              >
                {processingItems.has(item.id) ? (
                  <div className="h-5 w-5 animate-spin rounded-full border-2 border-current border-t-transparent" />
                ) : (
                  <CheckCircleIcon />
                )}
              </button>
              <span
                className={`${
                  item.completed ? 'line-through text-gray-400' : ''
                }`}
                aria-label={item.completed ? 'Completed item' : 'Incomplete item'}
              >
                {item.name}
              </span>
            </div>
            <button
              onClick={() => deleteItem(item.id)}
              className={`transition-colors ${
                processingItems.has(item.id) ? 'text-red-300' : 'text-red-500 hover:text-red-600'
              }`}
              disabled={processingItems.has(item.id)}
              aria-label={`Delete ${item.name}`}
              data-testid="delete-item"
            >
              {processingItems.has(item.id) ? (
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-current border-t-transparent" />
              ) : (
                <TrashIcon className="h-5 w-5" />
              )}
            </button>
          </li>
        ))}
        {items.length === 0 && (
          <li className="text-center text-gray-500 py-4">
            No items in the list. Add some items above!
          </li>
        )}
      </ul>
    </div>
  );
}