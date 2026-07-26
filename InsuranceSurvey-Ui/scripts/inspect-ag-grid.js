try {
  const pkg = require('ag-grid-community');
  console.log('Top-level export keys from ag-grid-community:');
  console.log(Object.keys(pkg).sort().join(', '));
  // If theme exports exist at nested paths, show a few known candidates
  try { console.log('\nTry pkg.themeQuartz:', !!pkg.themeQuartz); } catch(e){}
  try { console.log('Try pkg.themes:', !!pkg.themes); } catch(e){}
  try { console.log('Try pkg.Theme:', !!pkg.Theme); } catch(e){}
} catch (err) {
  console.error('Error requiring ag-grid-community:', err.message || err);
  process.exit(1);
}
