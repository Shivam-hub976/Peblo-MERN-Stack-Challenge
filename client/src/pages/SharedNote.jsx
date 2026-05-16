import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';

const SharedNote = () => {
  const { shareId } = useParams(); // Grabs the ID from the URL
  const [note, setNote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchSharedNote = async () => {
      try {
        // Notice we are using plain axios here, NOT our custom API file. 
        // We don't want to send a VIP token because this is public!
        const response = await axios.get(`http://localhost:5000/api/notes/shared/${shareId}`);
        setNote(response.data);
      } catch (err) {
        setError('This note is either not public or does not exist.');
      } finally {
        setLoading(false);
      }
    };

    fetchSharedNote();
  }, [shareId]);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-gray-50 text-gray-500">Loading note...</div>;
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Oops!</h2>
        <p className="text-gray-600 mb-6">{error}</p>
        <Link to="/login" className="text-blue-600 hover:underline">Go to Peblo</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        {/* Simple Header */}
        <div className="mb-8 flex justify-between items-center">
          <span className="font-bold text-xl text-gray-900 tracking-tight">Peblo</span>
          {note.user?.name && (
            <span className="text-sm text-gray-500">Shared by {note.user.name}</span>
          )}
        </div>

        {/* The Note Content */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 md:p-12">
          <h1 className="text-4xl font-extrabold text-gray-900 mb-6">{note.title}</h1>
          
          {note.tags && note.tags.length > 0 && (
            <div className="flex gap-2 flex-wrap mb-8">
              {note.tags.map((tag, i) => (
                <span key={i} className="px-3 py-1 text-sm font-medium bg-blue-50 text-blue-600 rounded-full">
                  #{tag}
                </span>
              ))}
            </div>
          )}

          <div className="prose max-w-none text-gray-800 text-lg leading-relaxed whitespace-pre-wrap mb-10">
            {note.content}
          </div>

          {/* AI Summary Box (If it exists) */}
          {note.aiSummary && (
            <div className="mt-12 p-6 bg-purple-50 rounded-xl border border-purple-100">
              <h4 className="font-semibold text-purple-900 mb-2 flex items-center gap-2 text-lg">
                ✨ AI Summary
              </h4>
              <p className="text-purple-900 mb-4">{note.aiSummary}</p>
              {note.actionItems && note.actionItems.length > 0 && (
                <>
                  <h4 className="font-semibold text-purple-900 mb-2 mt-4">✅ Action Items</h4>
                  <ul className="list-disc list-inside text-purple-900 space-y-2">
                    {note.actionItems.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          )}
          
          <div className="mt-12 pt-6 border-t border-gray-100 text-sm text-gray-400">
            Last updated on {new Date(note.updatedAt).toLocaleDateString()}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SharedNote;