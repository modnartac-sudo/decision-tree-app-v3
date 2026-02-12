# Decision Tree Builder - Flowchart Mode

A beautiful, interactive decision tree mapping system with flowchart-style navigation, camera zoom/pan controls, and GitHub integration.

## 🎨 Features

### Visual Design
- **Lavender & Beige** aesthetic with Playfair Display and Poppins fonts
- **PAGE boxes** (lavender) - Represent actual web pages with code and files
- **BUTTON boxes** (beige) - Decision points with multiple outcomes
- Smooth camera zoom/pan navigation
- Flowchart-style layout with dotted connection lines

### Ranking System
- Hierarchical numbering: `(1)`, `(1-2)`, `(1-2--3)`, etc.
- All paths start from `(1)` (landing page)
- Single dash `-` = user action (button click)
- Double dash `--` = system outcome (result)
- Full path notation preserves tree structure

### Interactive Features
- **Rotatable Dials** for buttons/outcomes with blur effects
- **Click to Focus** - Camera zooms smoothly to any node
- **Edit Modals** - Clean popup interface for editing items
- **Code Editor** - Built-in HTML editor and file uploads
- **Auto-sync** - Changes saved to MongoDB backend
- **GitHub Integration** - Export entire tree to GitHub repo

### Navigation
- **Focused Node**: Large, fully visible, editable
- **Nearby Nodes** (parent/children): Medium size, slightly blurred
- **Distant Nodes**: Tiny thumbnails, heavily blurred
- **Zoom Controls**: +/- buttons and fit-to-screen
- **Pan**: Drag canvas to navigate
- **Click any node** to focus on it

## 🏗️ Architecture

```
Frontend (HTML/CSS/JS)
    ↕️ REST API
Backend (Node.js + Express)
    ↕️ Mongoose ODM
Database (MongoDB)
    ↕️ GitHub API
GitHub Repository (file storage)
```

## 📦 Installation

### Prerequisites
- Node.js 18+ 
- MongoDB (local or Atlas)
- Git
- GitHub account with personal access token

### Local Development

1. **Clone the repository**
```bash
git clone <your-repo-url>
cd decision-tree-app
```

2. **Install backend dependencies**
```bash
cd backend
npm install
```

3. **Configure environment variables**
```bash
cp .env.example .env
```

Edit `.env` file:
```env
MONGODB_URI=mongodb://localhost:27017/decision-tree
PORT=3000
NODE_ENV=development
```

4. **Start MongoDB** (if running locally)
```bash
mongod
```

5. **Start the server**
```bash
npm start
```

6. **Open browser**
```
http://localhost:3000
```

## 🚀 Deployment to Railway

### Option 1: GitHub Deploy (Recommended)

1. **Push code to GitHub**
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin <your-repo-url>
git push -u origin main
```

2. **Go to Railway** (https://railway.app)
   - Sign up/login with GitHub
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Choose your repository

3. **Add MongoDB Database**
   - In your Railway project, click "New"
   - Select "Database" → "Add MongoDB"
   - Railway will auto-provision a MongoDB instance

4. **Configure Environment Variables**
   - Railway auto-detects `MONGODB_URI` from the database
   - No manual configuration needed!
   - (Optional) Add `PORT` if you want specific port

5. **Deploy**
   - Railway automatically builds and deploys
   - Get your deployed URL (e.g., `https://your-app.up.railway.app`)

### Option 2: Railway CLI

1. **Install Railway CLI**
```bash
npm install -g @railway/cli
```

2. **Login**
```bash
railway login
```

3. **Initialize project**
```bash
railway init
```

4. **Add MongoDB**
```bash
railway add --database mongodb
```

5. **Deploy**
```bash
railway up
```

## 📖 Usage Guide

### Creating Your First Tree

1. **Start with Landing Page**
   - The root node `(1)` is created automatically
   - Add description, HTML code, and files

2. **Add Buttons**
   - Click "+ Add Button" at the bottom
   - Each button creates a BUTTON box (e.g., `(1-1)`, `(1-2)`)
   - Use the rotatable dial to navigate between buttons
   - Click edit icon (✏️) to edit button name and description

3. **Add Outcomes**
   - Click on a button box to focus on it
   - Add outcomes using "+ Add Outcome"
   - Each outcome creates a new PAGE box (e.g., `(1-1--1)`, `(1-1--2)`)
   - Edit outcome names and descriptions

4. **Navigate the Tree**
   - Click any box to zoom camera to it
   - Use arrow buttons on dial to navigate to children
   - Drag canvas to pan around
   - Use +/- zoom controls on the right

### GitHub Integration

1. **Get GitHub Token**
   - Go to GitHub → Settings → Developer settings → Personal access tokens
   - Generate new token (classic)
   - Check "repo" scope
   - Copy token

2. **Configure in UI**
   - Enter token in "GitHub Token" field
   - Enter repo in format: `username/repo-name`
   - Example: `johnsmith/my-decision-tree`

3. **Save to GitHub**
   - Click "💾 Save to GitHub"
   - Uploads tree structure as `tree-structure.json`
   - Uploads each page's HTML to `nodes/{ranking}/page.html`
   - Uploads files to `nodes/{ranking}/{filename}`

4. **Load from GitHub**
   - Click "📥 Load" to restore from GitHub
   - Clears local database and imports from repo

## 🎯 Ranking Examples

```
(1)           → Landing Page
(1-1)         → Login Button (on Landing Page)
(1-1--1)      → Login Success (outcome → new page)
(1-1--1-2)    → Dashboard Button (on Login Success page)
(1-1--1-2--1) → Profile Page (outcome from Dashboard Button)
(1-1--2)      → Login Failed (outcome → error page)
(1-2)         → Sign Up Button (on Landing Page)
(1-2--1)      → Sign Up Success (outcome → new page)
```

## 🔧 API Endpoints

### Nodes
- `GET /api/tree/nodes` - Get all nodes
- `GET /api/tree/nodes/:ranking` - Get specific node
- `POST /api/tree/nodes` - Create or update node
- `DELETE /api/tree/nodes/:ranking` - Delete node and descendants

### GitHub
- `POST /api/tree/github/save` - Save tree to GitHub
- `POST /api/tree/github/load` - Load tree from GitHub

### Stats
- `GET /api/tree/stats` - Get tree statistics

### Health
- `GET /api/health` - Check API status

## 🎨 Customization

### Colors
Edit CSS variables in `backend/public/index.html`:
```css
:root {
    --lavender: #B8A4D4;
    --beige: #E8D5B7;
    /* ... etc */
}
```

### Fonts
Change font imports in `<head>`:
```html
<link href="https://fonts.googleapis.com/css2?family=YourFont" rel="stylesheet">
```

### Node Positioning
Modify `calculateNodePosition()` function for different layouts.

## 🐛 Troubleshooting

### MongoDB Connection Issues
```bash
# Check if MongoDB is running
mongo --version

# Start MongoDB (Mac)
brew services start mongodb-community

# Start MongoDB (Linux)
sudo systemctl start mongod
```

### Railway Deployment Issues
- Check build logs in Railway dashboard
- Verify `MONGODB_URI` is set
- Ensure `package.json` has correct start script

### GitHub API Errors
- Verify token has `repo` scope
- Check repo name format: `owner/repo-name`
- Ensure repo exists and is accessible

## 📝 License

MIT License - feel free to use for your projects!

## 🚀 Next Steps

1. Add authentication (user accounts)
2. Multiple tree projects per user
3. Export to PDF/image
4. Collaborative editing
5. Version history
6. Template library
7. AI-powered suggestions

---

Built with ❤️ using Node.js, Express, MongoDB, and vanilla JavaScript
