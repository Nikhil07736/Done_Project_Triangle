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

  // Fix double uploads prefix like /uploads/uploads/
  content = content.replace(/\/uploads\/uploads\//g, '/uploads/');
  
  // Actually, more likely: it should just be /${project.cover_image}
  // since project.cover_image already starts with 'uploads/'
  content = content.replace(/\/uploads\/\$\{project\.cover_image\}/g, '/${project.cover_image}');
  content = content.replace(/\/uploads\/\$\{project\.image_path\}/g, '/${project.image_path}');

  if (content !== original) {
    fs.writeFileSync(f, content, 'utf8');
    console.log('Fixed Image Paths:', f);
  }
});
