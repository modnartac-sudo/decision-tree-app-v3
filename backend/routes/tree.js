const express = require('express');
const router = express.Router();
const Node = require('../models/Node');
const GitHubService = require('../services/GitHubService');

// Get all nodes
router.get('/nodes', async (req, res) => {
  try {
    const nodes = await Node.find().sort({ ranking: 1 });
    res.json({ success: true, nodes });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get single node by ranking
router.get('/nodes/:ranking', async (req, res) => {
  try {
    const ranking = decodeURIComponent(req.params.ranking);
    const node = await Node.findOne({ ranking });
    
    if (!node) {
      return res.status(404).json({ success: false, error: 'Node not found' });
    }
    
    res.json({ success: true, node });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Create or update a node
router.post('/nodes', async (req, res) => {
  try {
    const { ranking, type, description, htmlCode, files, buttons, outcomes, parentRanking, position } = req.body;
    
    let node = await Node.findOne({ ranking });
    
    if (node) {
      // Update existing node
      node.type = type || node.type;
      node.description = description !== undefined ? description : node.description;
      node.htmlCode = htmlCode !== undefined ? htmlCode : node.htmlCode;
      node.files = files !== undefined ? files : node.files;
      node.buttons = buttons !== undefined ? buttons : node.buttons;
      node.outcomes = outcomes !== undefined ? outcomes : node.outcomes;
      node.parentRanking = parentRanking !== undefined ? parentRanking : node.parentRanking;
      node.position = position !== undefined ? position : node.position;
      
      await node.save();
    } else {
      // Create new node
      node = new Node({
        ranking,
        type: type || Node.getRankingType(ranking),
        description: description || '',
        htmlCode: htmlCode || '',
        files: files || [],
        buttons: buttons || [],
        outcomes: outcomes || [],
        parentRanking: parentRanking || Node.getParentRanking(ranking),
        position: position || { x: 0, y: 0 }
      });
      
      await node.save();
    }
    
    res.json({ success: true, node });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Delete a node and all its descendants
router.delete('/nodes/:ranking', async (req, res) => {
  try {
    const ranking = decodeURIComponent(req.params.ranking);
    
    // Find all nodes that start with this ranking (descendants)
    const descendants = await Node.find({
      ranking: new RegExp(`^\\(${ranking.replace(/[()]/g, '')}`)
    });
    
    // Delete all descendants
    await Node.deleteMany({
      ranking: new RegExp(`^\\(${ranking.replace(/[()]/g, '')}`)
    });
    
    res.json({ success: true, deletedCount: descendants.length });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Save entire tree to GitHub
router.post('/github/save', async (req, res) => {
  try {
    const { token, owner, repo } = req.body;
    
    if (!token || !owner || !repo) {
      return res.status(400).json({ 
        success: false, 
        error: 'GitHub token, owner, and repo are required' 
      });
    }
    
    const github = new GitHubService(token, owner, repo);
    
    // Get all nodes
    const nodes = await Node.find();
    
    // Upload tree structure
    await github.uploadTreeStructure(nodes);
    
    // Upload each node's files and HTML
    for (const node of nodes) {
      // Upload HTML if exists
      if (node.htmlCode) {
        const result = await github.uploadNodeHTML(node.ranking, node.htmlCode);
        console.log(`Uploaded HTML for ${node.ranking}`);
      }
      
      // Upload files if exist
      if (node.files && node.files.length > 0) {
        for (const file of node.files) {
          if (file.content) {
            const result = await github.uploadNodeFile(node.ranking, file.name, file.content);
            
            // Update file with GitHub URL
            file.githubUrl = result.downloadUrl;
          }
        }
        await node.save();
      }
    }
    
    res.json({ success: true, message: 'Tree saved to GitHub successfully' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Load tree from GitHub
router.post('/github/load', async (req, res) => {
  try {
    const { token, owner, repo } = req.body;
    
    if (!token || !owner || !repo) {
      return res.status(400).json({ 
        success: false, 
        error: 'GitHub token, owner, and repo are required' 
      });
    }
    
    const github = new GitHubService(token, owner, repo);
    
    // Load tree structure
    const nodes = await github.loadTreeStructure();
    
    if (!nodes) {
      return res.status(404).json({ 
        success: false, 
        error: 'No tree structure found in GitHub repository' 
      });
    }
    
    // Clear existing nodes
    await Node.deleteMany({});
    
    // Insert loaded nodes
    await Node.insertMany(nodes);
    
    res.json({ success: true, nodes, message: 'Tree loaded from GitHub successfully' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get tree statistics
router.get('/stats', async (req, res) => {
  try {
    const totalNodes = await Node.countDocuments();
    const pageNodes = await Node.countDocuments({ type: 'PAGE' });
    const buttonNodes = await Node.countDocuments({ type: 'BUTTON' });
    
    res.json({
      success: true,
      stats: {
        totalNodes,
        pageNodes,
        buttonNodes
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
