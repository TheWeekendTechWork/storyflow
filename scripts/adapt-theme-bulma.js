#!/usr/bin/env node

/**
 * Bulma Theme Adaptation Script for StoryFlow Dashboard
 * 
 * This script detects existing Bulma/SASS variables or CSS variables in the project
 * and maps them to dashboard component tokens.
 */

const fs = require('fs');
const path = require('path');

// Paths to search
const searchPaths = [
  'frontend/src/styles',
  'frontend/src',
  'frontend/public',
];

const filePatterns = [
  '_variables.sass',
  '_variables.scss',
  'variables.sass',
  'variables.scss',
  'main.sass',
  'main.scss',
  'App.vue',
  'index.css',
];

// Token mapping configuration
const tokenMap = {
  'color-status-ahead': { sass: '$success', css: '--success', fallback: '#4CAF50' },
  'color-status-ontrack': { sass: '$success', css: '--success', fallback: '#8BC34A' },
  'color-status-atrisk': { sass: '$warning', css: '--warning', fallback: '#FFD54F' },
  'color-status-behind': { sass: '$danger', css: '--danger', fallback: '#E57373' },
  'color-accent': { sass: '$primary', css: '--primary', fallback: '#2196F3' },
  'color-kpi-bg': { sass: '$background', css: '--background', fallback: '#f6f8fb' },
  'color-surface': { sass: '$white', css: '--white', fallback: '#ffffff' },
  'text-muted': { sass: '$grey-light', css: '--grey-light', fallback: '#6b7280' },
  'color-text': { sass: '$text', css: '--text', fallback: '#363636' },
  'color-border': { sass: '$border', css: '--border', fallback: '#dbdbdb' },
};

const detectionLog = [];
const foundTokens = {};

/**
 * Search for files in specified paths
 */
function findFiles(basePath, patterns) {
  const foundFiles = [];
  
  patterns.forEach(pattern => {
    searchPaths.forEach(searchPath => {
      const fullPath = path.join(basePath, searchPath, pattern);
      if (fs.existsSync(fullPath)) {
        foundFiles.push(fullPath);
        detectionLog.push(`✓ Found: ${fullPath}`);
      }
    });
  });
  
  return foundFiles;
}

/**
 * Parse SASS/SCSS variable definitions
 */
function parseSassVariables(content) {
  const variables = {};
  // Match SASS variable definitions: $variable-name: value;
  const regex = /\$([a-zA-Z0-9_-]+)\s*:\s*([^;]+);/g;
  let match;
  
  while ((match = regex.exec(content)) !== null) {
    variables[`$${match[1]}`] = match[2].trim();
  }
  
  return variables;
}

/**
 * Parse CSS variable definitions
 */
function parseCssVariables(content) {
  const variables = {};
  // Match CSS custom properties: --variable-name: value;
  const regex = /--([a-zA-Z0-9_-]+)\s*:\s*([^;]+);/g;
  let match;
  
  while ((match = regex.exec(content)) !== null) {
    variables[`--${match[1]}`] = match[2].trim();
  }
  
  return variables;
}

/**
 * Scan project for Bulma variables
 */
function scanProject(basePath) {
  detectionLog.push('\n========================================');
  detectionLog.push('StoryFlow Dashboard Theme Detection');
  detectionLog.push('========================================\n');
  
  detectionLog.push('Scanning for Bulma/SASS configuration files...\n');
  
  // Find configuration files
  const files = findFiles(basePath, filePatterns);
  
  if (files.length === 0) {
    detectionLog.push('⚠ No SASS/SCSS configuration files found.');
    detectionLog.push('⚠ No CSS variable files found.');
    detectionLog.push('→ Will use fallback defaults.\n');
    return null;
  }
  
  let sassVariables = {};
  let cssVariables = {};
  
  // Parse found files
  files.forEach(file => {
    const content = fs.readFileSync(file, 'utf-8');
    const ext = path.extname(file);
    
    if (ext === '.sass' || ext === '.scss') {
      const vars = parseSassVariables(content);
      sassVariables = { ...sassVariables, ...vars };
      detectionLog.push(`  Parsed ${Object.keys(vars).length} SASS variables from ${path.basename(file)}`);
    } else if (ext === '.css' || ext === '.vue') {
      const vars = parseCssVariables(content);
      cssVariables = { ...cssVariables, ...vars };
      detectionLog.push(`  Parsed ${Object.keys(vars).length} CSS variables from ${path.basename(file)}`);
    }
  });
  
  detectionLog.push('');
  
  return { sassVariables, cssVariables };
}

/**
 * Map detected tokens to dashboard tokens
 */
function mapTokens(detected) {
  detectionLog.push('Mapping tokens to dashboard components...\n');
  
  if (!detected) {
    detectionLog.push('Using fallback defaults for all tokens.\n');
    Object.keys(tokenMap).forEach(key => {
      foundTokens[key] = { value: tokenMap[key].fallback, source: 'fallback' };
    });
    return;
  }
  
  const { sassVariables, cssVariables } = detected;
  
  Object.keys(tokenMap).forEach(dashboardToken => {
    const config = tokenMap[dashboardToken];
    
    // Try SASS variable first
    if (sassVariables[config.sass]) {
      foundTokens[dashboardToken] = {
        value: `#{${config.sass}}`,
        source: 'sass',
        original: config.sass
      };
      detectionLog.push(`  ✓ ${dashboardToken}: ${config.sass} → ${sassVariables[config.sass]}`);
    }
    // Try CSS variable
    else if (cssVariables[config.css]) {
      foundTokens[dashboardToken] = {
        value: `var(${config.css})`,
        source: 'css',
        original: config.css
      };
      detectionLog.push(`  ✓ ${dashboardToken}: ${config.css} → ${cssVariables[config.css]}`);
    }
    // Use fallback
    else {
      foundTokens[dashboardToken] = {
        value: config.fallback,
        source: 'fallback'
      };
      detectionLog.push(`  ⚠ ${dashboardToken}: using fallback → ${config.fallback}`);
    }
  });
  
  detectionLog.push('');
}

/**
 * Generate tokens.scss file
 */
function generateTokensFile(outputPath) {
  const hasSassTokens = Object.values(foundTokens).some(t => t.source === 'sass');
  
  let content = `/**
 * StoryFlow Dashboard Design Tokens
 * Generated by adapt-theme-bulma.js
 * 
 * This file maps Bulma variables to dashboard component tokens.
 */

`;
  
  // If we have SASS variables, we need to import Bulma first
  if (hasSassTokens) {
    content += `@import 'bulma/sass/utilities/initial-variables';\n`;
    content += `@import 'bulma/sass/utilities/derived-variables';\n\n`;
  }
  
  content += `:root {\n`;
  
  Object.keys(foundTokens).forEach(token => {
    const { value, source, original } = foundTokens[token];
    const comment = source === 'fallback' 
      ? ' // Fallback default' 
      : original 
        ? ` // From ${original}`
        : '';
    content += `  --${token}: ${value};${comment}\n`;
  });
  
  content += `}\n\n`;
  
  // Add additional dashboard-specific tokens
  content += `// Dashboard-specific tokens\n`;
  content += `:root {\n`;
  content += `  --progress-bar-height: 8px;\n`;
  content += `  --status-pill-radius: 12px;\n`;
  content += `  --kpi-card-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);\n`;
  content += `  --transition-speed: 0.2s;\n`;
  content += `}\n\n`;
  
  // Add responsive breakpoints from Bulma
  content += `// Bulma breakpoints for reference\n`;
  content += `// Mobile: up to 768px\n`;
  content += `// Tablet: 769px to 1023px\n`;
  content += `// Desktop: 1024px to 1215px\n`;
  content += `// Widescreen: 1216px to 1407px\n`;
  content += `// FullHD: 1408px and above\n`;
  
  return content;
}

/**
 * Generate THEME_ADAPTATION.md documentation
 */
function generateDocumentation(basePath) {
  let doc = `# StoryFlow Dashboard Theme Adaptation Report

## Overview

This document describes how the StoryFlow dashboard adapts to the project's existing Bulma/SASS configuration.

## Detection Process

The theme adaptation script scanned the following locations:
${searchPaths.map(p => `- \`${p}\`\n`).join('')}

Looking for these configuration files:
${filePatterns.map(p => `- \`${p}\`\n`).join('')}

## Detection Results

\`\`\`
${detectionLog.join('\n')}
\`\`\`

## Token Mapping

The following design tokens were mapped for dashboard components:

| Dashboard Token | Source | Value | Notes |
|----------------|--------|-------|-------|
`;

  Object.keys(foundTokens).forEach(token => {
    const { value, source, original } = foundTokens[token];
    const sourceDisplay = source === 'sass' ? `SASS (${original})` 
      : source === 'css' ? `CSS (${original})`
      : 'Fallback Default';
    const notes = source === 'fallback' ? 'No matching Bulma variable found' : 'Mapped from project';
    doc += `| \`--${token}\` | ${sourceDisplay} | \`${value}\` | ${notes} |\n`;
  });

  doc += `\n## Status Band Colors\n\n`;
  doc += `The dashboard uses the following color coding for story progress:\n\n`;
  doc += `- **Ahead** (≥100% of 50k target): Uses \`--color-status-ahead\`\n`;
  doc += `- **On Track** (60-99%): Uses \`--color-status-ontrack\`\n`;
  doc += `- **At Risk** (30-59%): Uses \`--color-status-atrisk\`\n`;
  doc += `- **Behind** (<30%): Uses \`--color-status-behind\`\n\n`;

  doc += `## Customization\n\n`;
  doc += `To customize dashboard colors:\n\n`;
  doc += `1. **Using SASS**: Modify Bulma variables in \`frontend/src/styles/_variables.scss\`\n`;
  doc += `2. **Using CSS**: Override CSS custom properties in \`frontend/src/styles/tokens.scss\`\n`;
  doc += `3. **Direct override**: Edit \`frontend/src/styles/tokens.scss\` directly\n\n`;

  doc += `## File Locations\n\n`;
  doc += `- **Generated tokens**: \`frontend/src/styles/tokens.scss\`\n`;
  doc += `- **Dashboard components**: \`frontend/src/components/dashboard/\`\n`;
  doc += `- **This report**: \`THEME_ADAPTATION.md\`\n`;
  doc += `- **Detection log**: \`theme-detection.log\`\n\n`;

  doc += `## Integration\n\n`;
  doc += `The tokens are automatically imported in dashboard components via:\n\n`;
  doc += `\`\`\`vue\n`;
  doc += `<style lang="scss" scoped>\n`;
  doc += `@import '@/styles/tokens.scss';\n\n`;
  doc += `.status-pill {\n`;
  doc += `  background: var(--color-status-ahead);\n`;
  doc += `}\n`;
  doc += `</style>\n`;
  doc += `\`\`\`\n\n`;

  doc += `---\n\n`;
  doc += `*Generated on ${new Date().toISOString()}*\n`;

  return doc;
}

/**
 * Main execution
 */
function main() {
  const projectRoot = path.join(__dirname, '..');
  
  console.log('🎨 StoryFlow Dashboard Theme Adaptation\n');
  
  // Scan project
  const detected = scanProject(projectRoot);
  
  // Map tokens
  mapTokens(detected);
  
  // Ensure styles directory exists
  const stylesDir = path.join(projectRoot, 'frontend', 'src', 'styles');
  if (!fs.existsSync(stylesDir)) {
    fs.mkdirSync(stylesDir, { recursive: true });
    detectionLog.push(`✓ Created directory: ${stylesDir}\n`);
  }
  
  // Generate tokens file
  const tokensPath = path.join(stylesDir, 'tokens.scss');
  const tokensContent = generateTokensFile(tokensPath);
  fs.writeFileSync(tokensPath, tokensContent, 'utf-8');
  console.log(`✓ Generated: ${tokensPath}`);
  
  // Generate documentation
  const docPath = path.join(projectRoot, 'THEME_ADAPTATION.md');
  const docContent = generateDocumentation(projectRoot);
  fs.writeFileSync(docPath, docContent, 'utf-8');
  console.log(`✓ Generated: ${docPath}`);
  
  // Write detection log
  const logPath = path.join(projectRoot, 'theme-detection.log');
  fs.writeFileSync(logPath, detectionLog.join('\n'), 'utf-8');
  console.log(`✓ Generated: ${logPath}`);
  
  console.log('\n✅ Theme adaptation complete!\n');
  console.log('Summary:');
  console.log(`  - Tokens mapped: ${Object.keys(foundTokens).length}`);
  console.log(`  - SASS tokens: ${Object.values(foundTokens).filter(t => t.source === 'sass').length}`);
  console.log(`  - CSS tokens: ${Object.values(foundTokens).filter(t => t.source === 'css').length}`);
  console.log(`  - Fallback tokens: ${Object.values(foundTokens).filter(t => t.source === 'fallback').length}`);
  console.log('\nNext steps:');
  console.log('  1. Review THEME_ADAPTATION.md for details');
  console.log('  2. Customize colors in frontend/src/styles/tokens.scss if needed');
  console.log('  3. Run npm install to ensure all dependencies are present');
  console.log('  4. Run npm run dev to start the dashboard\n');
}

// Run the script
if (require.main === module) {
  main();
}

module.exports = { scanProject, mapTokens, generateTokensFile, generateDocumentation };
