import mongoose from 'mongoose';

const noteSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'User', // This links the note to a specific user
  },
  title: {
    type: String,
    default: 'Untitled Note',
  },
  content: {
    type: String,
    default: '',
  },
  tags: {
    type: [String],
    default: [],
  },
  isPublic: {
    type: Boolean,
    default: false,
  },
  shareId: {
    type: String,
    unique: true, // We will generate a random string for public links later
    sparse: true,
  },
  aiSummary: {
    type: String,
  },
  actionItems: {
    type: [String],
  }
}, { timestamps: true });

const Note = mongoose.model('Note', noteSchema);
export default Note;