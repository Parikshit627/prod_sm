const fs = require('fs');
const path = require('path');
try {
  const { themeQuartz } = require('ag-grid-community');

  const myTheme = themeQuartz.withParams({
    backgroundColor: '#1f2836',
    browserColorScheme: 'dark',
    chromeBackgroundColor: {
      ref: 'foregroundColor',
      mix: 0.07,
      onto: 'backgroundColor'
    },
    foregroundColor: '#FFF',
    headerFontSize: 14
  });

  // Try several likely builder method names used by ag-grid theme objects
  let css;
  if (typeof myTheme.build === 'function') css = myTheme.build();
  else if (typeof myTheme.buildTheme === 'function') css = myTheme.buildTheme();
  else if (typeof myTheme.toCss === 'function') css = myTheme.toCss();
  else if (typeof myTheme.toString === 'function') css = myTheme.toString();
  else if (typeof myTheme.getCss === 'function') css = myTheme.getCss();
  else {
    console.error('Cannot find a method to generate CSS from the theme object. Available keys:');
    console.error(Object.keys(myTheme));
    process.exit(2);
  }

  const outDir = path.join(__dirname, '..', 'src', 'styles');
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, 'ag-theme-my.css');
  fs.writeFileSync(outPath, css, 'utf8');
  console.log('Wrote generated theme CSS to', outPath);
} catch (err) {
  console.error('Error generating theme CSS:', err && err.message ? err.message : err);
  process.exit(1);
}
