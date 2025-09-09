#!/usr/bin/env node

/**
 * Replit to Vercel Migration Sync Script
 * Automates the migration setup process
 */

import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class MigrationSync {
  constructor() {
    this.projectRoot = process.cwd();
    this.templatesDir = path.join(__dirname);
  }

  async run() {
    console.log('🚀 Starting Replit to Vercel Migration Setup...\n');

    try {
      await this.checkPrerequisites();
      await this.copyTemplateFiles();
      await this.setupGitHubWorkflow();
      await this.consolidateAPIEndpoints();
      await this.updatePackageJson();
      await this.createEnvironmentTemplate();
      
      console.log('\n✅ Migration setup completed successfully!');
      console.log('\n📋 Next Steps:');
      console.log('1. Update DATABASE_URL in .env');
      console.log('2. Configure Vercel project settings');
      console.log('3. Set up GitHub secrets');
      console.log('4. Run: npm run build');
      console.log('5. Deploy to Vercel');
      
    } catch (error) {
      console.error('❌ Migration setup failed:', error.message);
      process.exit(1);
    }
  }

  async checkPrerequisites() {
    console.log('🔍 Checking prerequisites...');
    
    // Check if this is a Node.js project
    if (!fs.existsSync(path.join(this.projectRoot, 'package.json'))) {
      throw new Error('No package.json found. Run this in a Node.js project root.');
    }

    // Check for client directory
    if (!fs.existsSync(path.join(this.projectRoot, 'client'))) {
      console.warn('⚠️  No client directory found. Creating one...');
      fs.mkdirSync(path.join(this.projectRoot, 'client'));
    }

    // Check for server directory
    if (!fs.existsSync(path.join(this.projectRoot, 'server'))) {
      console.warn('⚠️  No server directory found. Creating one...');
      fs.mkdirSync(path.join(this.projectRoot, 'server'));
    }

    console.log('✅ Prerequisites checked');
  }

  async copyTemplateFiles() {
    console.log('📁 Copying template files...');

    const templateFiles = [
      'vercel.json',
      'database-migration.sql'
    ];

    for (const file of templateFiles) {
      const sourcePath = path.join(this.templatesDir, file);
      const destPath = path.join(this.projectRoot, file);
      
      if (fs.existsSync(sourcePath)) {
        fs.copyFileSync(sourcePath, destPath);
        console.log(`   ✅ Copied ${file}`);
      }
    }
  }

  async setupGitHubWorkflow() {
    console.log('⚙️  Setting up GitHub workflow...');

    const workflowDir = path.join(this.projectRoot, '.github', 'workflows');
    
    if (!fs.existsSync(workflowDir)) {
      fs.mkdirSync(workflowDir, { recursive: true });
    }

    const sourcePath = path.join(this.templatesDir, 'github-workflow.yml');
    const destPath = path.join(workflowDir, 'deploy.yml');

    if (fs.existsSync(sourcePath)) {
      fs.copyFileSync(sourcePath, destPath);
      console.log('   ✅ GitHub workflow created');
    }
  }

  async consolidateAPIEndpoints() {
    console.log('🔗 Setting up API consolidation...');

    const apiDir = path.join(this.projectRoot, 'api');
    if (!fs.existsSync(apiDir)) {
      fs.mkdirSync(apiDir);
    }

    // Copy example consolidated endpoint
    const examplePath = path.join(this.templatesDir, 'api-consolidation-example.js');
    const destPath = path.join(apiDir, 'example-consolidated.js');

    if (fs.existsSync(examplePath)) {
      fs.copyFileSync(examplePath, destPath);
      console.log('   ✅ API consolidation example created');
    }

    console.log('   📝 Remember to consolidate your endpoints based on the example');
  }

  async updatePackageJson() {
    console.log('📦 Updating package.json...');

    const packageJsonPath = path.join(this.projectRoot, 'package.json');
    const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));

    // Add build scripts if they don't exist
    if (!packageJson.scripts) {
      packageJson.scripts = {};
    }

    const requiredScripts = {
      'build': 'cd client && npm install && npm run build',
      'start': 'node server/index.js',
      'dev': 'NODE_ENV=development tsx server/index.ts'
    };

    let updated = false;
    for (const [script, command] of Object.entries(requiredScripts)) {
      if (!packageJson.scripts[script]) {
        packageJson.scripts[script] = command;
        updated = true;
        console.log(`   ✅ Added script: ${script}`);
      }
    }

    if (updated) {
      fs.writeFileSync(packageJsonPath, JSON.stringify(packageJson, null, 2));
      console.log('   ✅ package.json updated');
    } else {
      console.log('   ✅ package.json already configured');
    }
  }

  async createEnvironmentTemplate() {
    console.log('🔐 Creating environment template...');

    const envTemplatePath = path.join(this.projectRoot, '.env.example');
    const envTemplate = `# Database Configuration
DATABASE_URL=postgresql://user:password@host:port/database

# Session Configuration  
SESSION_SECRET=your-secret-key-here

# External API Keys (add as needed)
# OPENAI_API_KEY=
# STRIPE_SECRET_KEY=
# SENDGRID_API_KEY=

# Vercel Configuration (for GitHub Actions)
# VERCEL_TOKEN=
# ORG_ID=
# PROJECT_ID=
`;

    fs.writeFileSync(envTemplatePath, envTemplate);
    console.log('   ✅ Environment template created (.env.example)');
  }
}

// Run the migration setup
if (import.meta.url === `file://${process.argv[1]}`) {
  const migration = new MigrationSync();
  migration.run();
}

export default MigrationSync;