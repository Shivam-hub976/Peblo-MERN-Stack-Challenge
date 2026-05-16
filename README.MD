Peblo AI Notes - Full Stack Developer Challenge
Hey! This is my submission for the Peblo Full Stack Developer challenge. It’s a dedicated workspace for managing notes with an AI layer that helps summarize long thoughts and extract action items automatically.

🏗️ How I built this (Architecture)
I went with the MERN stack for this project because it allows for fast data modeling and high scalability.

Frontend: React + Vite (for speed) and Tailwind CSS v4 for the UI. I used a "Dashboard" approach where everything—from stats to note creation—is visible on one screen.

Backend: Node.js and Express. I kept the routing modular (split into controllers and routes) to keep the code clean.

AI Integration: I’m using the Google Gemini 2.5/3.0 model. I wrote a custom prompt logic on the backend that forces the AI to return a specific JSON structure so the frontend can display action items as a clean checklist.

Database: MongoDB. I used Aggregation Pipelines to calculate the workspace stats (total notes, top tags) directly in the database for better performance.

🚀 Quick Start (Setup Instructions)

1. Prerequisites
   Make sure you have Node.js installed on your machine. You will also need a MongoDB Atlas URI and a Google AI Studio API key.

2. Environment Variables
   I've included .env.example files in both the client and server folders.
   Server .env needs:

PORT=5000

MONGO_URI (Your MongoDB connection string)

JWT_SECRET (Anything you want)

GEMINI_API_KEY (Your Google AI key)

3. Installation
   Open two terminals.

Terminal 1: The Backend

Bash
cd server
npm install
npm run dev
Terminal 2: The Frontend

Bash
cd client
npm install
npm run dev
The app should now be running at http://localhost:5173.

🛠️ Features I implemented
Full Auth: Sign up and login with JWT stored in LocalStorage.

Note CRUD: You can create, read, update (edit), and delete notes.

Search Engine: Real-time search that looks through your text AND the AI-generated summaries.

AI Power: One-click summary generation that extracts a TL;DR and a Todo list from your notes.

Public Sharing: A toggle that generates a unique link (e.g., /share/abc123). This link works even if the person isn't logged in (view-only).

Stats Dashboard: A live panel showing your most used tags and note counts.

🎥 Demo Walkthrough
Auth: Create a new user.

Creating: Add a note with some technical text and tags like work, dev.

AI: Click "Ask AI" and wait a few seconds for the magic.

Share: Turn on sharing and open the link in a Guest/Incognito window.

Search: Type a keyword in the search bar to see instant filtering.

🧪 API Testing
I used Postman to test the routes during development. All protected routes require a Bearer <token> in the Authorization header.

Author: Shivam Kumar

Tech: MongoDB, Express, React, Node, Tailwind, Gemini AI.
