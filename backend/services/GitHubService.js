const axios = require('axios');

class GitHubService {
  constructor(token, owner, repo) {
    this.token = token;
    this.owner = owner;
    this.repo = repo;
    this.baseURL = 'https://api.github.com';
  }

  // Upload or update a file in GitHub
  async uploadFile(path, content, message = 'Update file') {
    try {
      // First, try to get the file to get its SHA (for updates)
      let sha = null;
      try {
        const getResponse = await axios.get(
          `${this.baseURL}/repos/${this.owner}/${this.repo}/contents/${path}`,
          {
            headers: {
              'Authorization': `token ${this.token}`,
              'Accept': 'application/vnd.github.v3+json'
            }
          }
        );
        if (getResponse.data && getResponse.data.sha) {
          sha = getResponse.data.sha;
        }
      } catch (e) {
        // File doesn't exist, which is fine
      }

      // Upload or update the file
      const body = {
        message,
        content: Buffer.from(content).toString('base64')
      };
      
      if (sha) {
        body.sha = sha;
      }

      const response = await axios.put(
        `${this.baseURL}/repos/${this.owner}/${this.repo}/contents/${path}`,
        body,
        {
          headers: {
            'Authorization': `token ${this.token}`,
            'Accept': 'application/vnd.github.v3+json',
            'Content-Type': 'application/json'
          }
        }
      );

      return {
        success: true,
        url: response.data.content.html_url,
        downloadUrl: response.data.content.download_url
      };
    } catch (error) {
      console.error('GitHub upload error:', error.response?.data || error.message);
      throw new Error(`Failed to upload to GitHub: ${error.message}`);
    }
  }

  // Upload tree structure as JSON
  async uploadTreeStructure(nodes) {
    const content = JSON.stringify(nodes, null, 2);
    return await this.uploadFile('tree-structure.json', content, 'Update tree structure');
  }

  // Upload node's HTML file
  async uploadNodeHTML(ranking, htmlCode) {
    const sanitizedRanking = ranking.replace(/[()]/g, '').replace(/--?/g, '-');
    const path = `nodes/${sanitizedRanking}/page.html`;
    return await this.uploadFile(path, htmlCode, `Update HTML for ${ranking}`);
  }

  // Upload node's uploaded file
  async uploadNodeFile(ranking, fileName, fileContent) {
    const sanitizedRanking = ranking.replace(/[()]/g, '').replace(/--?/g, '-');
    const path = `nodes/${sanitizedRanking}/${fileName}`;
    
    // If fileContent is base64 data URL, extract the base64 part
    let content = fileContent;
    if (fileContent.startsWith('data:')) {
      const base64Match = fileContent.match(/base64,(.+)/);
      if (base64Match) {
        content = Buffer.from(base64Match[1], 'base64').toString('utf-8');
      }
    }
    
    return await this.uploadFile(path, content, `Upload ${fileName} for ${ranking}`);
  }

  // Load tree structure from GitHub
  async loadTreeStructure() {
    try {
      const response = await axios.get(
        `${this.baseURL}/repos/${this.owner}/${this.repo}/contents/tree-structure.json`,
        {
          headers: {
            'Authorization': `token ${this.token}`,
            'Accept': 'application/vnd.github.v3+json'
          }
        }
      );

      const content = Buffer.from(response.data.content, 'base64').toString('utf-8');
      return JSON.parse(content);
    } catch (error) {
      if (error.response?.status === 404) {
        return null; // Tree structure doesn't exist yet
      }
      throw new Error(`Failed to load from GitHub: ${error.message}`);
    }
  }

  // Delete a file from GitHub
  async deleteFile(path) {
    try {
      // Get file SHA first
      const getResponse = await axios.get(
        `${this.baseURL}/repos/${this.owner}/${this.repo}/contents/${path}`,
        {
          headers: {
            'Authorization': `token ${this.token}`,
            'Accept': 'application/vnd.github.v3+json'
          }
        }
      );

      const sha = getResponse.data.sha;

      // Delete the file
      await axios.delete(
        `${this.baseURL}/repos/${this.owner}/${this.repo}/contents/${path}`,
        {
          data: {
            message: `Delete ${path}`,
            sha: sha
          },
          headers: {
            'Authorization': `token ${this.token}`,
            'Accept': 'application/vnd.github.v3+json'
          }
        }
      );

      return { success: true };
    } catch (error) {
      console.error('GitHub delete error:', error.response?.data || error.message);
      return { success: false, error: error.message };
    }
  }
}

module.exports = GitHubService;
