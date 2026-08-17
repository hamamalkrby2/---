const fs = require('fs');

function checkFile(file) {
  const code = fs.readFileSync(file, 'utf8');
  
  // Find all key={...} or key="..."
  const keyRegex = /key=(?:\{([^}]+)\}|"([^"]+)"|'([^']+)')/g;
  let match;
  
  const keys = [];
  while ((match = keyRegex.exec(code)) !== null) {
    keys.push(match[1] || match[2] || match[3]);
  }
  
  // Now, what if a static key like "home-view" is used twice?
  const counts = {};
  for (const k of keys) {
    if (!k.includes('${')) {
       // Only count static keys!
       counts[k] = (counts[k] || 0) + 1;
    }
  }
  
  for (const [k, c] of Object.entries(counts)) {
    if (c > 1) {
      console.log(`Duplicate static key in ${file}: ${k} (${c} times)`);
    }
  }
}

checkFile('src/App.tsx');
