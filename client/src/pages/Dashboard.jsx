import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';

const Dashboard = () => {
  const [notes, setNotes] = useState([]);
  
  // Form States
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState(''); 
  
  // 🔥 NEW: State to track which note we are currently editing
  const [editingId, setEditingId] = useState(null); 

  const [searchTerm, setSearchTerm] = useState(''); 
  const [generatingId, setGeneratingId] = useState(null);
  const [stats, setStats] = useState({ totalNotes: 0, publicNotes: 0, topTags: [] });
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    if (!localStorage.getItem('token')) {
      navigate('/login');
      return;
    }

    const delayDebounceFn = setTimeout(() => {
      fetchNotes(searchTerm);
      fetchStats();
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm, navigate]);

  const fetchNotes = async (searchQuery = '') => {
    try {
      const response = await API.get(`/notes?search=${searchQuery}`);
      setNotes(response.data);
    } catch (error) {
      if (error.response?.status === 401) navigate('/login');
    }
  };

  const fetchStats = async () => {
    try {
      const response = await API.get('/notes/stats');
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats', error);
    }
  };

  // 🔥 UPDATED: Now handles both Creating AND Updating notes!
  const handleSubmitNote = async (e) => {
    e.preventDefault();
    if (!title && !content) return;
    
    const tagArray = tags.split(',').map(tag => tag.trim()).filter(tag => tag !== '');

    try {
      if (editingId) {
        // WE ARE UPDATING AN EXISTING NOTE
        const response = await API.patch(`/notes/${editingId}`, { title, content, tags: tagArray });
        setNotes(notes.map(note => note._id === editingId ? response.data : note));
        cancelEdit(); // Clear form after editing
      } else {
        // WE ARE CREATING A NEW NOTE
        const response = await API.post('/notes', { title, content, tags: tagArray });
        setNotes([response.data, ...notes]);
        setTitle('');
        setContent('');
        setTags('');
        fetchStats(); 
      }
    } catch (error) {
      console.error('Error saving note', error);
    }
  };

  // 🔥 NEW: Function to load a note into the form when "Edit" is clicked
  const handleEditClick = (note) => {
    setEditingId(note._id);
    setTitle(note.title);
    setContent(note.content);
    setTags(note.tags ? note.tags.join(', ') : '');
    // Scroll to the top of the page smoothly so the user sees the form
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // 🔥 NEW: Function to cancel editing and clear the form
  const cancelEdit = () => {
    setEditingId(null);
    setTitle('');
    setContent('');
    setTags('');
  };

  const handleDelete = async (id) => {
    try {
      await API.delete(`/notes/${id}`);
      setNotes(notes.filter(note => note._id !== id));
      fetchStats(); 
    } catch (error) {
      console.error('Error deleting note', error);
    }
  };

  const handleGenerateAI = async (id) => {
    setGeneratingId(id);
    try {
      const response = await API.post(`/notes/${id}/generate-summary`);
      setNotes(notes.map(note => note._id === id ? response.data : note));
    } catch (error) {
      console.error('Error generating AI summary', error);
      alert('Failed to generate AI summary.');
    } finally {
      setGeneratingId(null);
    }
  };

  const handleToggleShare = async (id) => {
    try {
      const response = await API.patch(`/notes/${id}/share`);
      setNotes(notes.map(note => note._id === id ? response.data : note));
      fetchStats(); 
    } catch (error) {
      console.error('Error toggling share', error);
      alert('Failed to update sharing settings.');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="flex justify-between items-center mb-8 max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900">Peblo Workspace</h1>
        <div className="flex items-center gap-4">
          <span className="text-gray-600">Hello, {user?.name}</span>
          <button onClick={handleLogout} className="px-4 py-2 text-sm text-red-600 bg-red-50 rounded-md hover:bg-red-100">
            Logout
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* LEFT COLUMN: STATS & CREATE NOTE */}
        <div className="md:col-span-1 flex flex-col gap-6">
          
          <div className="bg-linear-to-br from-gray-900 to-black p-6 rounded-xl shadow-lg text-white">
            <h2 className="text-lg font-semibold mb-4 text-gray-100 flex items-center gap-2">
              📊 Workspace Insights
            </h2>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="bg-gray-800 p-3 rounded-lg text-center">
                <p className="text-3xl font-bold text-blue-400">{stats.totalNotes}</p>
                <p className="text-xs text-gray-400 uppercase tracking-wider mt-1">Total Notes</p>
              </div>
              <div className="bg-gray-800 p-3 rounded-lg text-center">
                <p className="text-3xl font-bold text-purple-400">{stats.publicNotes}</p>
                <p className="text-xs text-gray-400 uppercase tracking-wider mt-1">Shared</p>
              </div>
            </div>
            
            {stats.topTags.length > 0 && (
              <div>
                <p className="text-xs text-gray-400 uppercase tracking-wider mb-2">Top Tags</p>
                <div className="flex flex-wrap gap-2">
                  {stats.topTags.map((tagObj, i) => (
                    <span key={i} className="px-2 py-1 text-xs font-medium bg-gray-800 text-gray-300 rounded-md border border-gray-700">
                      #{tagObj._id} ({tagObj.count})
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* CREATE / EDIT NOTE PANEL */}
          <div className={`p-6 rounded-xl shadow-sm border transition-all ${editingId ? 'bg-blue-50 border-blue-200' : 'bg-white border-gray-100'} sticky top-8`}>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-gray-900">
                {editingId ? '✏️ Edit Note' : 'Create Note'}
              </h2>
              {editingId && (
                <button onClick={cancelEdit} className="text-xs font-bold text-gray-500 hover:text-gray-800">
                  Cancel
                </button>
              )}
            </div>

            <form onSubmit={handleSubmitNote} className="space-y-4">
              <input
                type="text" placeholder="Note Title..." value={title} onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium bg-white"
              />
              <textarea
                placeholder="Write your note here..."
                value={content} onChange={(e) => setContent(e.target.value)} rows="6"
                className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none bg-white"
              />
              <input
                type="text" placeholder="Tags (comma separated, e.g. work, idea)" value={tags} onChange={(e) => setTags(e.target.value)}
                className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white"
              />
              <button 
                type="submit" 
                className={`w-full py-2 text-white rounded-md transition ${editingId ? 'bg-blue-600 hover:bg-blue-700' : 'bg-black hover:bg-gray-800'}`}
              >
                {editingId ? 'Update Note' : 'Save Note'}
              </button>
            </form>
          </div>
        </div>

        {/* RIGHT COLUMN: NOTES DISPLAY AREA */}
        <div className="md:col-span-2 flex flex-col gap-4">
          
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
            <input
              type="text"
              placeholder="🔍 Search in titles, content, or AI summaries..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 bg-gray-50 border-transparent rounded-lg focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition"
            />
          </div>

          <div className="grid grid-cols-1 gap-4">
            {notes.length === 0 ? (
              <div className="p-8 text-center text-gray-500 bg-white rounded-xl border border-dashed border-gray-300">
                {searchTerm ? 'No notes match your search.' : 'No notes yet. Create your first one on the left!'}
              </div>
            ) : (
              notes.map((note) => (
                <div key={note._id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col">
                  
                  <div className="mb-4">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-bold text-xl text-gray-900">{note.title}</h3>
                      {note.tags && note.tags.length > 0 && (
                        <div className="flex gap-1 flex-wrap">
                          {note.tags.map((tag, i) => (
                            <span key={i} className="px-2 py-1 text-xs font-medium bg-blue-50 text-blue-600 rounded-md">
                              #{tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    <p className="text-gray-700 whitespace-pre-wrap">{note.content}</p>
                  </div>

                  {note.aiSummary && (
                    <div className="my-4 p-4 bg-purple-50 rounded-lg border border-purple-100">
                      <h4 className="font-semibold text-purple-800 mb-1 flex items-center gap-2">✨ AI Summary</h4>
                      <p className="text-sm text-purple-900 mb-3">{note.aiSummary}</p>
                      {note.actionItems && note.actionItems.length > 0 && (
                        <>
                          <h4 className="font-semibold text-purple-800 mb-1 flex items-center gap-2 mt-3">✅ Action Items</h4>
                          <ul className="list-disc list-inside text-sm text-purple-900 space-y-1">
                            {note.actionItems.map((item, index) => (
                              <li key={index}>{item}</li>
                            ))}
                          </ul>
                        </>
                      )}
                    </div>
                  )}

                  <div className="mt-auto pt-4 border-t border-gray-100 flex flex-col gap-3">
                    {note.isPublic && note.shareId && (
                      <div className="bg-blue-50 p-2 rounded text-xs flex justify-between items-center border border-blue-100">
                        <span className="text-blue-800 truncate mr-2 font-mono">
                          {window.location.origin}/share/{note.shareId}
                        </span>
                        <button 
                          onClick={() => navigator.clipboard.writeText(`${window.location.origin}/share/${note.shareId}`)}
                          className="text-blue-600 font-bold hover:text-blue-800"
                        >
                          Copy
                        </button>
                      </div>
                    )}

                    <div className="flex justify-between items-center">
                      <span className="text-xs text-gray-400">
                        {new Date(note.createdAt).toLocaleDateString()}
                      </span>
                      <div className="flex gap-3">
                        <button 
                          onClick={() => handleToggleShare(note._id)} 
                          className={`text-sm font-medium transition ${note.isPublic ? 'text-blue-600' : 'text-gray-500 hover:text-blue-600'}`}
                        >
                          {note.isPublic ? '🔓 Shared' : '🔒 Share'}
                        </button>
                        
                        {/* 🔥 NEW: Edit Button */}
                        <button 
                          onClick={() => handleEditClick(note)} 
                          className="text-sm font-medium text-gray-500 hover:text-blue-600 transition"
                        >
                          Edit
                        </button>

                        <button 
                          onClick={() => handleGenerateAI(note._id)} disabled={generatingId === note._id}
                          className="text-sm font-medium text-purple-600 hover:text-purple-800 disabled:opacity-50 transition"
                        >
                          {generatingId === note._id ? '✨ Thinking...' : '✨ Ask AI'}
                        </button>
                        <button onClick={() => handleDelete(note._id)} className="text-sm font-medium text-red-500 hover:text-red-700 transition">
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;