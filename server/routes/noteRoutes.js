import express from 'express';
import { getNotes, createNote, updateNote, deleteNote, generateNoteSummary, toggleShareNote, getSharedNote, getNoteStats } from '../controllers/noteController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// ==========================================
// PUBLIC ROUTES
// ==========================================
router.route('/shared/:shareId').get(getSharedNote);

// ==========================================
// PROTECTED ROUTES
// ==========================================

// Get all notes, and Create a note
router.route('/')
  .get(protect, getNotes)
  .post(protect, createNote);

// 🔥 GET STATS (MUST BE ABOVE /:id) 🔥
router.route('/stats')
  .get(protect, getNoteStats);

// Update, and Delete a specific note
router.route('/:id')
  .patch(protect, updateNote)
  .delete(protect, deleteNote);

// Toggle Public Sharing
router.route('/:id/share')
  .patch(protect, toggleShareNote);

// Generate AI Summary
router.route('/:id/generate-summary')
  .post(protect, generateNoteSummary);

export default router;