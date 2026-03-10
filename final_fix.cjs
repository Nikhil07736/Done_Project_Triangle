const fs = require('fs');
const path = require('path');

function walk(dir, fn) {
  if (!fs.existsSync(dir)) return;
  fs.readdirSync(dir).forEach(file => {
    const p = path.join(dir, file);
    if (fs.statSync(p).isDirectory()) walk(p, fn);
    else fn(p);
  });
}

const srcDir = path.join(__dirname, 'src');

walk(srcDir, (filepath) => {
  if (!filepath.match(/\.(jsx?)$/)) return;
  let content = fs.readFileSync(filepath, 'utf8');
  let original = content;

  // 1. Socket URLs - Replace the whole line to be sure
  content = content.replace(
    /const\s+socketURL\s*=\s*import\.meta\.env\.VITE_API_BASE_URL\s*\|\|\s*["']http:\/\/localhost:5000["'];/g,
    'const socketURL = (import.meta.env.VITE_API_BASE_URL || "https://projecttriangle-backend.onrender.com/api").replace(/\\/api\\/?$/, "") || "https://projecttriangle-backend.onrender.com";'
  );

  // 2. Direct API calls http://localhost:5000/api/...
  // We'll wrap them in template literals if they aren't already.
  // Example: "http://localhost:5000/api/projects" -> `${import.meta.env.VITE_API_BASE_URL || "https://projecttriangle-backend.onrender.com/api"}/projects`
  
  // Replace "http://localhost:5000/api" with `${import.meta.env.VITE_API_BASE_URL || "https://projecttriangle-backend.onrender.com/api"}`
  // Handle both double and single quotes
  content = content.replace(
    /["']http:\/\/localhost:5000\/api([^"']*)["']/g,
    '`${import.meta.env.VITE_API_BASE_URL || "https://projecttriangle-backend.onrender.com/api"}$1`'
  );

  // 3. Uploads and root URLs http://localhost:5000/uploads/...
  content = content.replace(
    /["']http:\/\/localhost:5000\/uploads([^"']*)["']/g,
    '`${(import.meta.env.VITE_API_BASE_URL || "https://projecttriangle-backend.onrender.com/api").replace(/\\/api\\/?$/, "")}/uploads$1`'
  );

  // 4. Standalone http://localhost:5000 in existing template literals
  // `http://localhost:5000${project.fileUrl}` -> `${(import.meta.env.VITE_API_BASE_URL || "https://projecttriangle-backend.onrender.com/api").replace(/\/api\/?$/, "")}${project.fileUrl}`
  content = content.replace(
    /http:\/\/localhost:5000(\$\{)/g,
    '${(import.meta.env.VITE_API_BASE_URL || "https://projecttriangle-backend.onrender.com/api").replace(/\\/api\\/?$/, "")}$1'
  );

  // 5. Any remaining "http://localhost:5000" strings (like in ExploreProjects.jsx)
  content = content.replace(
    /["']http:\/\/localhost:5000\/([^"']*)["']/g,
    '`${(import.meta.env.VITE_API_BASE_URL || "https://projecttriangle-backend.onrender.com/api").replace(/\\/api\\/?$/, "")}/$1`'
  );

  if (content !== original) {
    fs.writeFileSync(filepath, content, 'utf8');
    console.log('Fixed:', filepath);
  }
});

console.log('Done.');
