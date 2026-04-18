module.exports = {
  input: {
    // Graph input sources for wings frontend
    openapi: './src/api/docs/openapi.yaml',        // Auto-generated API spec from backend
    codebase: './src',                             // React source code
    components: './src/components',                // React components
    pages: './src/pages'                           // Route pages
  },
  output: {
    format: ['svg', 'json', 'html'],
    directory: './docs/graphs'
  },
  graphs: {
    apiEndpoints: true,                            // Generate API endpoints used by frontend
    codeStructure: true,                           // Generate component dependency graph
    dataFlow: true,                                // Generate data flow diagrams
    databaseSchema: false                          // Not applicable for frontend
  }
};
