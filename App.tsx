
import React, { useState, useEffect, useCallback, FormEvent } from 'react';
import { Task } from './types';

// Checkmark icon component
const CheckIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
  </svg>
);

// Plus icon component for the add button
const PlusIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
  </svg>
);


export default function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTaskText, setNewTaskText] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);

  const getTasks = useCallback(async () => {
    try {
      setError(null);
      const response = await fetch('/api/getTasks');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setTasks(data.tasks || []);
    } catch (e) {
      if (e instanceof Error) {
        setError(`Failed to fetch tasks: ${e.message}`);
      } else {
        setError('An unknown error occurred while fetching tasks.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    getTasks();
  }, [getTasks]);

  const handleAddTask = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!newTaskText.trim()) return;

    setIsAdding(true);
    setError(null);

    try {
      const response = await fetch('/api/addTask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: newTaskText.trim() }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }
      
      setNewTaskText('');
      await getTasks(); // Refresh the list
    } catch (e) {
      if (e instanceof Error) {
        setError(`Failed to add task: ${e.message}`);
      } else {
        setError('An unknown error occurred while adding the task.');
      }
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-200 dark:from-gray-800 dark:to-gray-900 flex items-center justify-center p-4 font-sans">
      <div className="w-full max-w-lg mx-auto bg-white dark:bg-gray-800 rounded-2xl shadow-2xl overflow-hidden transform hover:scale-[1.01] transition-transform duration-500">
        <div className="p-8">
          <header className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-800 dark:text-white">ToDo List</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-2">Powered by Vercel & React</p>
          </header>
          
          <form onSubmit={handleAddTask} className="flex gap-3 mb-8">
            <input
              type="text"
              value={newTaskText}
              onChange={(e) => setNewTaskText(e.target.value)}
              placeholder="Add a new task..."
              className="flex-grow p-3 border-2 border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition duration-300 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400"
              disabled={isAdding}
            />
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold p-3 rounded-lg flex items-center justify-center transition-all duration-300 disabled:bg-blue-400 disabled:cursor-not-allowed transform hover:scale-105"
              disabled={isAdding || !newTaskText.trim()}
            >
              {isAdding ? (
                <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <PlusIcon className="w-6 h-6" />
              )}
            </button>
          </form>

          {error && <p className="text-red-500 bg-red-100 dark:bg-red-900/50 p-3 rounded-lg text-center mb-4">{error}</p>}
          
          <div className="space-y-4 h-80 overflow-y-auto pr-2">
            {loading ? (
              <p className="text-center text-gray-500 dark:text-gray-400">Loading tasks...</p>
            ) : tasks.length === 0 ? (
                <div className="text-center py-10">
                    <p className="text-gray-500 dark:text-gray-400">No tasks yet. Add one above!</p>
                </div>
            ) : (
              <ul className="space-y-3">
                {tasks.map((task) => (
                  <li key={task.id} className="flex items-center bg-gray-100 dark:bg-gray-700 p-4 rounded-lg shadow-sm animate-[fadeIn_0.5s_ease-out_forwards] opacity-0" style={{ animationDelay: `${tasks.indexOf(task) * 100}ms` }}>
                    <CheckIcon className="w-6 h-6 text-green-500 mr-4 flex-shrink-0" />
                    <span className="text-gray-800 dark:text-gray-200 break-all">{task.text}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
