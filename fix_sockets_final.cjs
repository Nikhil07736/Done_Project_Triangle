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

  // Intelligent Socket URL logic
  // If we are on Vercel (window.location.hostname !== 'localhost'), we MUST use the Render URL.
  // If we are local, we can use the empty string (current origin) which is proxied by Vite.
  const newSocketLogic = "const socketURL = window.location.hostname === 'localhost' ? '' : 'https://projecttriangle-backend.onrender.com';";

  // Regex to match various versions of socketURL I might have created
  content = content.replace(/const socketURL = \(import\.meta\.env\.VITE_API_BASE_URL.*?https:\/\/projecttriangle-backend\.onrender\.com['\"];/g, newSocketLogic);
  content = content.replace(/const socketURL = window\.location\.hostname === ['\"]localhost['\"] \? ['\"]http:\/\/localhost:5000['\"] : ['\"]https:\/\/projecttriangle-backend\.onrender\.com['\"];/g, newSocketLogic);

  if (content !== original) {
    fs.writeFileSync(f, content, 'utf8');
    console.log('Fixed Socket logic:', f);
  }
});
