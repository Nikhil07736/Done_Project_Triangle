const fs = require('fs');
const path = require('path');

function walk(dir, fn) {
  if (!fs.existsSync(dir)) return;
  fs.readdirSync(dir).forEach(file => {
    const p = path.join(dir, file);
    if (fs.statSync(p).isDirectory()) walk(p, fn);
    else if (p.match(/\.(jsx?)$/)) fn(p);
  });
}

const frontendDir = path.join(__dirname, 'src');
walk(frontendDir, (f) => {
  let content = fs.readFileSync(f, 'utf8');
  let original = content;

  // 1. Convert absolute API URLs to relative /api
  content = content.replace(/https:\/\/projecttriangle-backend\.onrender\.com\/api/g, '/api');
  content = content.replace(/http:\/\/localhost:5000\/api/g, '/api');

  // 2. Handle the template literals I might have left behind
  content = content.replace(/`\$\{import\.meta\.env\.VITE_API_BASE_URL.*?\}\/listings`/g, '"/api/listings"');
  content = content.replace(/`\$\{import\.meta\.env\.VITE_API_BASE_URL.*?\}listings`/g, '"/api/listings"');
  content = content.replace(/`http:\/\/localhost:5000\/\$\{project\.cover_image\}`/g, '`/uploads/${project.cover_image}`');
  content = content.replace(/`https:\/\/projecttriangle-backend\.onrender\.com\/\$\{project\.cover_image\}`/g, '`/uploads/${project.cover_image}`');

  // 3. Fix standard image paths
  content = content.replace(/https:\/\/projecttriangle-backend\.onrender\.com\/uploads/g, '/uploads');
  content = content.replace(/http:\/\/localhost:5000\/uploads/g, '/uploads');
  
  // 4. Fallback for generic localhost strings
  content = content.replace(/http:\/\/localhost:5000\//g, '/');
  content = content.replace(/https:\/\/projecttriangle-backend\.onrender\.com\//g, '/');

  // 5. Fix any double slashes created like //api
  content = content.replace(/([^:])\/\/api/g, '$1/api');
  content = content.replace(/([^:])\/\/uploads/g, '$1/uploads');

  if (content !== original) {
    fs.writeFileSync(f, content, 'utf8');
    console.log('Normalized:', f);
  }
});

console.log('All files normalized to relative paths.');
