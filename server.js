/**
 * server.js
 *
 * Decision Tree Backend
 * ---------------------
 * Rules enforced:
 * 1. GitHub is the SINGLE source of truth
 * 2. Tree is written to GitHub ONLY when user clicks Save
 * 3. On server start / page load, tree is ALWAYS loaded from GitHub
 * 4. MongoDB is OPTIONAL and NON-AUTHORITATIVE (used only for drafts if needed)
 */

require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');
const mongoose = require('mongoose');
const fetch = require('node-fetch'); // npm install node-fetch@2

const app = express();

/* -------------------------------------------------------------------------- */
/*                               CONFIGURATION                                */
/* -------------------------------------------------------------------------- */

// Environment variables (REQUIRED)
const PORT = process.env.PORT || 3000;
const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
const GITHUB_OWNER = process.env.GITHUB_OWNER; // e.g. modnartac-sudo
const GITHUB_REPO = process.env.GITHUB_REPO;   // e.g. decision-tree-app-v3
const GITHUB_BRANCH = process.env.GITHUB_BRANCH || 'main';

// File in GitHub that stores the tree (SINGLE SOURCE OF TRUTH)
const TREE_FILE_PATH = 'data/tree.json';

// Optional MongoDB (NON-AUTHORITATIVE)
const MONGODB_URI = process.env.MONGODB_URI;

/* -------------------------------------------------------------------------- */
/*                              SAFETY CHECKS                                 */
/* -------------------------------------------------------------------------- */

if (!GITHUB_TOKEN || !GITHUB_OWNER || !GITHUB_REPO) {
  console.error('❌ Missing required GitHub environment variables');
  console.error('Required: GITHUB_TOKEN, GITHUB_OWNER, GITHUB_REPO');
  process.exit(1);
}

/* -------------------------------------------------------------------------- */
/*                                  MIDDLEWARE                                 */
/* -------------------------------------------------------------------------- */

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

/* -------------------------------------------------------------------------- */
/*                          OPTIONAL MONGODB CONNECTION                         */
/* -------------------------------------------------------------------------- */
/**
 * MongoDB is NOT the source of truth.
 * It may be used later for drafts, autosave, users, etc.
 * Server MUST NOT crash if MongoDB is unavailable.
 */

if (MONGODB_URI) {
  mongoose
    .connect(MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    })
    .then(() => {
      console.log('🟢 MongoDB connected (non-authoritative)');
    })
    .catch((err) => {
      console.error('🟠 MongoDB connection failed (continuing without it)');
      console.error(err.message);
    });
}

/* -------------------------------------------------------------------------- */
/*                          GITHUB HELPER FUNCTIONS                             */
/* -------------------------------------------------------------------------- */

/**
 * Fetch file from GitHub
 */
async function fetchFileFromGitHub(path) {
  const url = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/contents/${path}?ref=${GITHUB_BRANCH}`;

  const res = await fetch(url, {
    headers: {
      Authorization: `token ${GITHUB_TOKEN}`,
      Accept: 'application/vnd.github.v3+json',
    },
  });

  if (res.status === 404) {
    return null;
  }

  if (!res.ok) {
    throw new Error(`GitHub fetch failed: ${res.status}`);
  }

  const data = await res.json();
  const content = Buffer.from(data.content, 'base64').toString('utf-8');

  return {
    content: JSON.parse(content),
    sha: data.sha,
  };
}

/**
 * Save file to GitHub (CREATE or UPDATE)
 */
async function saveFileToGitHub(path, jsonData, sha = null) {
  const url = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/contents/${path}`;

  const body = {
    message: 'Save decision tree',
    content: Buffer.from(JSON.stringify(jsonData, null, 2)).toString('base64'),
    branch: GITHUB_BRANCH,
  };

  if (sha) body.sha = sha;

  const res = await fetch(url, {
    method: 'PUT',
    headers: {
      Authorization: `token ${GITHUB_TOKEN}`,
      Accept: 'application/vnd.github.v3+json',
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`GitHub save failed: ${err}`);
  }

  return res.json();
}

/* -------------------------------------------------------------------------- */
/*                                   ROUTES                                    */
/* -------------------------------------------------------------------------- */

/**
 * HEALTH CHECK
 * Railway uses this implicitly
 */
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    service: 'decision-tree-backend',
    github: 'connected',
    mongodb:
      mongoose.connection.readyState === 1
        ? 'connected'
        : 'not_connected',
  });
});

/**
 * LOAD TREE (ALWAYS FROM GITHUB)
 * Source of truth = GitHub
 */
app.get('/api/tree', async (req, res) => {
  try {
    const file = await fetchFileFromGitHub(TREE_FILE_PATH);

    if (!file) {
      return res.json({
        success: true,
        tree: null,
        message: 'No saved tree found. Starting fresh.',
      });
    }

    res.json({
      success: true,
      tree: file.content,
    });
  } catch (err) {
    console.error('❌ Load tree error:', err.message);
    res.status(500).json({
      success: false,
      error: 'Failed to load tree from GitHub',
    });
  }
});

/**
 * SAVE TREE (EXPLICIT USER ACTION ONLY)
 * This is the ONLY place GitHub is written to
 */
app.post('/api/tree/save', async (req, res) => {
  try {
    const { tree } = req.body;

    if (!tree) {
      return res.status(400).json({
        success: false,
        error: 'Tree data is required',
      });
    }

    // Fetch existing file to get SHA (if exists)
    const existing = await fetchFileFromGitHub(TREE_FILE_PATH);

    await saveFileToGitHub(
      TREE_FILE_PATH,
      tree,
      existing ? existing.sha : null
    );

    res.json({
      success: true,
      message: 'Tree saved to GitHub successfully',
    });
  } catch (err) {
    console.error('❌ Save tree error:', err.message);
    res.status(500).json({
      success: false,
      error: 'Failed to save tree to GitHub',
    });
  }
});

/**
 * ROOT ROUTE (IMPORTANT FOR RAILWAY)
 */
app.get('/', (req, res) => {
  res.send('Decision Tree Backend is running 🚀');
});

/* -------------------------------------------------------------------------- */
/*                              ERROR HANDLING                                 */
/* -------------------------------------------------------------------------- */

app.use((err, req, res, next) => {
  console.error('❌ Server error:', err);
  res.status(500).json({
    success: false,
    error: 'Internal server error',
  });
});

/* -------------------------------------------------------------------------- */
/*                               START SERVER                                  */
/* -------------------------------------------------------------------------- */

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📦 GitHub repo: ${GITHUB_OWNER}/${GITHUB_REPO}`);
  console.log(`📄 Tree file: ${TREE_FILE_PATH}`);
});
