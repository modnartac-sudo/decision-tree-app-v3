# Quick Start Guide - Decision Tree Builder

## 🚀 Get Running in 5 Minutes

### Local Development

```bash
# 1. Install dependencies
cd backend
npm install

# 2. Start MongoDB (if you have it installed)
mongod

# 3. Create .env file
cp .env.example .env

# 4. Start server
npm start

# 5. Open browser
# http://localhost:3000
```

### Deploy to Railway (FREE)

```bash
# 1. Push to GitHub
git init
git add .
git commit -m "Initial commit"
git push origin main

# 2. Go to railway.app
# - Login with GitHub
# - New Project → Deploy from GitHub
# - Select your repo
# - Add MongoDB database
# - Done! Get your URL

# 3. Use your app
# https://your-app.up.railway.app
```

## 📱 First Use

1. **Landing page** `(1)` is created automatically
2. **Add description**: "This is my homepage"
3. **Add HTML code** (optional): `<h1>Welcome!</h1>`
4. **Add buttons**: Click "+ Add Button"
   - Button 1: "Login"
   - Button 2: "Sign Up"
5. **Click on button box** to focus on it
6. **Add outcomes**: Click "+ Add Outcome"
   - Outcome 1: "Success" → leads to dashboard page
   - Outcome 2: "Error" → stays on same page
7. **Navigate**: Click any box to zoom to it
8. **Pan**: Drag canvas to move around
9. **Zoom**: Use +/- buttons or mouse wheel

## 💾 GitHub Backup

1. Get token: GitHub → Settings → Developer Settings → Tokens
2. Create repo: `github.com/username/my-tree`
3. In app: Enter token and "username/my-tree"
4. Click "Save to GitHub"

## 🎯 Box Types

- **PAGE** (Lavender): Actual web pages with code
  - Example: `(1)`, `(1-1--1)`, `(1-2--3-4--2)`
  - Has: Description, HTML code, files, buttons

- **BUTTON** (Beige): Decision points
  - Example: `(1-1)`, `(1-2--3-4)`
  - Has: Description, outcomes

## 🔢 Numbering

- `(1)` = Landing page
- `(1-2)` = Button 2 on landing page
- `(1-2--3)` = Outcome 3 from that button (new page)
- `(1-2--3-1)` = Button 1 on that new page
- `(1-2--3-1--2)` = Outcome 2 (another page)

Always starts with `(1)`!

## 🎨 Features

✅ Flowchart-style visual layout
✅ Camera zoom/pan navigation
✅ Rotatable dials for buttons/outcomes
✅ Edit modals for clean interface
✅ MongoDB backend (auto-saves)
✅ GitHub integration (backup/restore)
✅ Beautiful lavender/beige theme

## 🆘 Need Help?

- Check `README.md` for full documentation
- API health check: http://localhost:3000/api/health
- MongoDB issues? Make sure `mongod` is running
- Railway issues? Check build logs in dashboard

Happy tree building! 🌳
