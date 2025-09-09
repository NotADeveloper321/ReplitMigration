# Replit to Vercel Migration Guide

## Overview
This guide helps you migrate any Replit full-stack project to Vercel with database integration. Based on successful migration of Mystic Journey Marketplace.

## Prerequisites
- Replit project with Express/React stack
- GitHub account
- Vercel account
- Database provider account (Neon, PlanetScale, etc.)

## Step 1: Project Structure Setup

### Required Files:
1. Copy `vercel.json` to your project root
2. Create `.github/workflows/deploy.yml` 
3. Set up consolidated API endpoints

## Step 2: Database Migration

### From Replit DB to External Database:

1. **Export Data:**
```bash
# In Replit shell
npm run db:push --force
# Export your schema and data
```

2. **Set up External Database:**
- Sign up for Neon/PlanetScale/Supabase
- Create database
- Get connection string

3. **Update Environment Variables:**
```env
DATABASE_URL=your_external_database_url
```

## Step 3: API Consolidation for Vercel

### Problem: Vercel Hobby Plan Limit
- Maximum 12 serverless functions
- Replit projects often exceed this

### Solution: Consolidated Endpoints
Group related endpoints into single files:

**Instead of:**
```
api/products.js
api/products/[id].js  
api/products/create.js
api/products/update.js
api/products/delete.js
```

**Use:**
```
api/products.js (handles all product operations)
api/auth.js (handles all auth operations)
api/cart.js (handles all cart operations)
```

## Step 4: Build Configuration

### Update package.json:
```json
{
  "scripts": {
    "build": "cd client && npm run build",
    "start": "node server/index.js"
  }
}
```

### Client build setup:
```json
// client/package.json
{
  "scripts": {
    "build": "vite build",
    "preview": "vite preview"
  }
}
```

## Step 5: GitHub Integration

1. **Create GitHub Repository**
2. **Push Code:**
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/username/repo.git
git push -u origin main
```

3. **Set up GitHub Secrets:**
- `VERCEL_TOKEN`
- `ORG_ID` 
- `PROJECT_ID`

## Step 6: Vercel Deployment

1. **Connect Repository**
2. **Configure Environment Variables:**
   - All your database credentials
   - API keys
   - Session secrets

3. **Deploy**

## Common Migration Issues & Solutions

### Issue: Function Limit Exceeded
**Solution:** Consolidate API endpoints (see api-consolidation-example.js)

### Issue: Build Failures
**Solution:** Update vercel.json build configuration

### Issue: Database Connection
**Solution:** Update connection strings and environment variables

### Issue: Routing Problems
**Solution:** Configure rewrites in vercel.json

## Template Files Included:

1. `vercel.json` - Complete Vercel configuration
2. `github-workflow.yml` - Automated deployment
3. `api-consolidation-example.js` - Endpoint consolidation pattern
4. `database-migration.sql` - Schema migration template

## Testing Migration:

1. **Local Testing:**
```bash
npm run build
vercel dev
```

2. **Production Testing:**
```bash
vercel --prod
```

## Post-Migration Checklist:

- [ ] All API endpoints working
- [ ] Database connections established  
- [ ] Environment variables configured
- [ ] Frontend routing functional
- [ ] Authentication working
- [ ] File uploads (if applicable)
- [ ] Third-party integrations

## Rollback Plan:

If migration fails, your original Replit project remains untouched. You can continue development there while troubleshooting the Vercel deployment.

## Cost Comparison:

**Replit:** $20/month for Core plan
**Vercel + Neon:** 
- Vercel Hobby: Free (limited)
- Neon Free: 0.5GB storage
- Total: Free to start, $20+ for production

This migration setup can be reused for any Replit full-stack project with minimal modifications.