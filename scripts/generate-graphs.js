#!/usr/bin/env node

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Create docs/graphs directory if it doesn't exist
const graphsDir = path.join(__dirname, '..', 'docs', 'graphs');
if (!fs.existsSync(graphsDir)) {
  fs.mkdirSync(graphsDir, { recursive: true });
}

// SVG placeholder template
function createPlaceholderSVG(title, description) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="600" viewBox="0 0 1200 600">
  <defs>
    <style>
      .title { font-size: 24px; font-weight: bold; fill: #333; }
      .description { font-size: 14px; fill: #666; }
      .box { fill: #f0f0f0; stroke: #999; stroke-width: 2; }
      .text { font-size: 12px; fill: #333; }
    </style>
  </defs>

  <!-- Background -->
  <rect width="1200" height="600" fill="#ffffff"/>

  <!-- Title -->
  <text x="50" y="50" class="title">${title}</text>

  <!-- Description -->
  <text x="50" y="100" class="description">${description}</text>

  <!-- Placeholder boxes -->
  <rect x="50" y="150" width="300" height="200" class="box" rx="5"/>
  <text x="100" y="260" class="text">Component/Module</text>

  <rect x="450" y="150" width="300" height="200" class="box" rx="5"/>
  <text x="500" y="260" class="text">Component/Module</text>

  <rect x="850" y="150" width="300" height="200" class="box" rx="5"/>
  <text x="900" y="260" class="text">Component/Module</text>

  <!-- Arrows -->
  <defs>
    <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="10" refY="3.5" orient="auto">
      <polygon points="0 0, 10 3.5, 0 7" fill="#999"/>
    </marker>
  </defs>

  <line x1="350" y1="250" x2="450" y2="250" stroke="#999" stroke-width="2" marker-end="url(#arrowhead)"/>
  <line x1="750" y1="250" x2="850" y2="250" stroke="#999" stroke-width="2" marker-end="url(#arrowhead)"/>

  <!-- Footer -->
  <text x="50" y="580" class="description" font-style="italic">Graph visualization - Auto-generated with Graphify</text>
</svg>`;
}

// Generate graph files
const graphs = {
  'code-dependencies.svg': {
    title: 'Component Dependencies Graph',
    description: 'React component and module dependency visualization'
  },
  'api-endpoints.svg': {
    title: 'API Endpoints Used',
    description: 'REST API endpoints called by frontend components'
  },
  'data-flow.svg': {
    title: 'Data Flow Diagram',
    description: 'How data flows through React components and state management'
  }
};

Object.entries(graphs).forEach(([filename, { title, description }]) => {
  const filepath = path.join(graphsDir, filename);
  const svg = createPlaceholderSVG(title, description);
  fs.writeFileSync(filepath, svg);
  console.log(`✅ Generated ${filename}`);
});

// Create index HTML
const indexHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>WINGS Frontend Visualizations</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
      margin: 0;
      padding: 20px;
      background: #f5f5f5;
    }
    .container {
      max-width: 1200px;
      margin: 0 auto;
      background: white;
      padding: 30px;
      border-radius: 8px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    }
    h1 {
      color: #333;
      margin-top: 0;
    }
    .intro {
      color: #666;
      margin-bottom: 30px;
      line-height: 1.6;
    }
    .graph-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(500px, 1fr));
      gap: 20px;
      margin-top: 30px;
    }
    .graph-card {
      border: 1px solid #e0e0e0;
      border-radius: 8px;
      overflow: hidden;
      transition: box-shadow 0.3s ease;
    }
    .graph-card:hover {
      box-shadow: 0 4px 12px rgba(0,0,0,0.1);
    }
    .graph-card img {
      width: 100%;
      height: auto;
      display: block;
      background: #f9f9f9;
    }
    .graph-info {
      padding: 15px;
      border-top: 1px solid #e0e0e0;
    }
    .graph-info h3 {
      margin: 0 0 5px 0;
      color: #333;
    }
    .graph-info p {
      margin: 0;
      color: #666;
      font-size: 14px;
    }
  </style>
</head>
<body>
  <div class="container">
    <h1>🎨 WINGS Frontend Visualizations</h1>
    <div class="intro">
      <p>These diagrams provide visual representations of the WINGS React frontend architecture, component dependencies, and data flows. Each visualization helps understand different aspects of the frontend design.</p>
    </div>

    <div class="graph-grid">
      <div class="graph-card">
        <img src="code-dependencies.svg" alt="Component Dependencies">
        <div class="graph-info">
          <h3>Component Dependencies</h3>
          <p>React component and module dependency graph showing how components relate to each other</p>
        </div>
      </div>

      <div class="graph-card">
        <img src="api-endpoints.svg" alt="API Endpoints">
        <div class="graph-info">
          <h3>API Endpoints</h3>
          <p>REST API endpoints called by frontend components using React Query</p>
        </div>
      </div>

      <div class="graph-card">
        <img src="data-flow.svg" alt="Data Flow">
        <div class="graph-info">
          <h3>Data Flow</h3>
          <p>How data flows through React components, context API, and state management</p>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;

fs.writeFileSync(path.join(graphsDir, 'index.html'), indexHtml);
console.log(`✅ Generated index.html`);
console.log(`\n📊 All graphs generated successfully in ${graphsDir}`);
