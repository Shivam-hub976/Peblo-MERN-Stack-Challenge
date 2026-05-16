import Note from '../models/Note.js';
import { GoogleGenerativeAI } from '@google/generative-ai';
import crypto from 'crypto';


// @desc    Get all notes for the logged-in user (with Search & Filtering!)
// @route   GET /api/notes
export const getNotes = async (req, res) => {
  try {
    const { search, tag } = req.query;
    
    // Start with a basic query: only find notes belonging to this user
    let query = { user: req.user._id };

    // If the user typed something in the search bar, look in the title OR content
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } }, // 'i' means case-insensitive
        { content: { $regex: search, $options: 'i' } },
        { aiSummary: { $regex: search, $options: 'i' } } // Even search inside AI summaries!
      ];
    }

    // If the user clicked a specific tag filter
    if (tag) {
      query.tags = tag; 
    }

    const notes = await Note.find(query).sort({ updatedAt: -1 });
    res.json(notes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a new note
// @route   POST /api/notes
export const createNote = async (req, res) => {
  const { title, content, tags } = req.body;

  try {
    const note = new Note({
      user: req.user._id,
      title: title || 'Untitled Note',
      content: content || '',
      tags: tags || [],
    });

    const savedNote = await note.save();
    res.status(201).json(savedNote);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update a note (Auto-save will use this)
// @route   PATCH /api/notes/:id
export const updateNote = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);

    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }

    // Make sure the logged-in user actually owns this note
    if (note.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized to update this note' });
    }

    // Update the note with whatever data was sent in the request body
    const updatedNote = await Note.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true } // This tells Mongoose to return the updated version, not the old one
    );

    res.json(updatedNote);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a note
// @route   DELETE /api/notes/:id
export const deleteNote = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);

    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }

    if (note.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized to delete this note' });
    }

    await note.deleteOne();
    res.json({ message: 'Note removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// @desc    Generate AI Summary (Diagnostic Test)
// @route   POST /api/notes/:id/generate-summary
export const generateNoteSummary = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);

    if (!note) return res.status(404).json({ message: 'Note not found' });
    if (note.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    
    // 🔥 We use the model name directly from your diagnostic list!
    const model = genAI.getGenerativeModel({ 
      model: "gemini-2.5-flash", 
      generationConfig: { responseMimeType: "application/json" } 
    });

    const prompt = `
      Analyze this note and extract a summary and actionItems.
      Use this exact JSON schema:
      {
        "summary": "String",
        "actionItems": ["String", "String"]
      }
      
      Note Content:
      ${note.content}
    `;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    
    const aiData = JSON.parse(responseText);
    
    note.aiSummary = aiData.summary;
    note.actionItems = aiData.actionItems;
    const updatedNote = await note.save();

    res.json(updatedNote);
  } catch (error) {
    console.error('AI Parsing Error:', error);
    res.status(500).json({ message: 'Failed to generate AI summary' });
  }
};

// @desc    Toggle Public Sharing for a Note
// @route   PATCH /api/notes/:id/share
export const toggleShareNote = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);

    if (!note) return res.status(404).json({ message: 'Note not found' });
    if (note.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    // Flip the public status
    note.isPublic = !note.isPublic;

    // If we just made it public and it doesn't have a share link yet, create one
    if (note.isPublic && !note.shareId) {
      note.shareId = crypto.randomBytes(5).toString('hex'); // Generates a random string like 'a1b2c3d4e5'
    }

    const updatedNote = await note.save();
    res.json(updatedNote);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get a public note by its Share ID (NO LOGIN REQUIRED)
// @route   GET /api/notes/shared/:shareId
export const getSharedNote = async (req, res) => {
  try {
    // Find the note by its unique share ID and make sure it is actually public
    const note = await Note.findOne({ shareId: req.params.shareId, isPublic: true })
      // Optionally, we can fetch the creator's name so the public page says "Shared by [Name]"
      .populate('user', 'name'); 

    if (!note) {
      return res.status(404).json({ message: 'Note not found or is no longer public' });
    }

    res.json(note);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get productivity stats (Total notes, public notes, top tags)
// @route   GET /api/notes/stats
export const getNoteStats = async (req, res) => {
  try {
    // 1. Count total notes for this user
    const totalNotes = await Note.countDocuments({ user: req.user._id });

    // 2. Count how many of those are public
    const publicNotes = await Note.countDocuments({ user: req.user._id, isPublic: true });

    // 3. The Aggregation Pipeline: Calculate Top 5 Tags
    const topTags = await Note.aggregate([
      { $match: { user: req.user._id } }, // Step A: Get only this user's notes
      { $unwind: "$tags" },               // Step B: Break apart the tags arrays
      { $group: { _id: "$tags", count: { $sum: 1 } } }, // Step C: Count matching tags
      { $sort: { count: -1 } },           // Step D: Sort highest to lowest
      { $limit: 5 }                       // Step E: Keep only the top 5
    ]);

    res.json({ totalNotes, publicNotes, topTags });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};