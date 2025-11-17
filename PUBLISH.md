# 📦 Publishing Guide

This guide will help you publish the `create-demo-cli` package to npm.

## 🔧 Prerequisites

Before publishing, make sure you have:

1. **npm Account**: Create an account at [npmjs.com](https://www.npmjs.com)
2. **GitHub Repository**: Create a repository at [GitHub](https://github.com)
3. **Node.js**: Version >= 16.0.0
4. **npm**: Version >= 7.0.0

## 🚀 Step-by-Step Publishing Process

### Step 1: Prepare the Repository

1. **Create GitHub Repository**
   ```bash
   # Create a new repository on GitHub named "create-demo-cli"
   # URL: https://github.com/YOUR_USERNAME/create-demo-cli
   ```

2. **Initialize Git and Push Code**
   ```bash
   cd /path/to/interactive-cli-demo

   # Initialize git (if not already done)
   git init
   git add .
   git commit -m "Initial commit: Interactive CLI demo tool"

   # Add remote repository
   git remote add origin https://github.com/YOUR_USERNAME/create-demo-cli.git

   # Push to GitHub
   git branch -M main
   git push -u origin main
   ```

3. **Update Repository URLs**
   ```bash
   # Edit package.json and update the repository URL to match your GitHub repo
   # Change "tangyue" to your actual GitHub username
   ```

### Step 2: Test Locally

Before publishing, test that everything works:

1. **Test the CLI locally**
   ```bash
   # Install locally for testing
   npm install -g .

   # Test the command
   create-demo
   ```

2. **Run tests**
   ```bash
   npm test
   npm run lint
   ```

3. **Verify package contents**
   ```bash
   # Check what will be published
   npm pack --dry-run
   ```

### Step 3: Login to npm

```bash
# Login to npm (if not already logged in)
npm login

# Verify you're logged in
npm whoami
```

### Step 4: Publish to npm

```bash
# First, make sure you're in the project directory
cd /path/to/interactive-cli-demo

# Publish the package
npm publish

# For scoped packages (if using @yourscope/package-name):
# npm publish --access public
```

### Step 5: Verify Publication

1. **Check npm**
   ```bash
   # Search for your package
   npm search create-demo-cli

   # View package details
   npm view create-demo-cli
   ```

2. **Test Installation**
   ```bash
   # Create a new directory for testing
   mkdir test-install && cd test-install

   # Install your published package
   npm install -g create-demo-cli

   # Test the command
   create-demo
   ```

## 🔧 Troubleshooting

### Common Issues

#### 1. **Package Name Already Exists**
```bash
# Choose a different name in package.json
"name": "my-unique-cli-tool"
```

#### 2. **Permission Denied**
```bash
# Make sure bin/index.js has execute permissions
chmod +x bin/index.js
```

#### 3. **Files Not Included**
```bash
# Check what's being published
npm pack --dry-run

# Adjust files array in package.json or .npmignore
```

#### 4. **Dependencies Missing**
```bash
# Make sure all runtime dependencies are in "dependencies"
# Development dependencies go in "devDependencies"
```

### Version Management

#### Update Version
```bash
# For patch updates (1.0.0 -> 1.0.1)
npm version patch

# For minor updates (1.0.0 -> 1.1.0)
npm version minor

# For major updates (1.0.0 -> 2.0.0)
npm version major

# Then publish
npm publish
```

#### Deprecate Old Versions
```bash
# Deprecate a specific version
npm deprecate create-demo-cli@1.0.0 "Use version 1.0.1 instead"

# Undeprecate
npm deprecate create-demo-cli@1.0.0 ""
```

## 📚 Additional Configuration

### Add Badges to README

Update your README.md with npm badges:

```markdown
[![npm version](https://badge.fury.io/js/create-demo-cli.svg)](https://badge.fury.io/js/create-demo-cli)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D16.0.0-brightgreen)](https://nodejs.org/)
```

### Set Up CI/CD

Create `.github/workflows/publish.yml`:

```yaml
name: Publish to npm
on:
  release:
    types: [published]
jobs:
  publish:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
          registry-url: 'https://registry.npmjs.org'
      - run: npm ci
      - run: npm test
      - run: npm publish
        env:
          NODE_AUTH_TOKEN: ${{ secrets.NPM_TOKEN }}
```

## 🎉 Post-Publication

### Update Documentation

1. **Add installation instructions** to your GitHub repository
2. **Create examples** showing how to use your CLI
3. **Add changelog** for version updates

### Promote Your Package

1. **Share on social media**
2. **Write a blog post**
3. **Add to awesome lists**
4. **Engage with the community**

### Monitor and Maintain

```bash
# Check download stats
npm view create-demo-cli downloads

# Check dependents
npm view create-demo-cli dependents

# Update dependencies regularly
npm audit
npm update
```

## 📞 Support

If you encounter issues during publishing:

1. Check the [npm documentation](https://docs.npmjs.com/)
2. Search existing issues on [npm support](https://npm.community/)
3. Open an issue in your GitHub repository

## ✅ Checklist

- [ ] GitHub repository created
- [ ] Code pushed to GitHub
- [ ] package.json repository URL updated
- [ ] Local testing completed
- [ ] npm login completed
- [ ] Package published successfully
- [ ] Installation tested
- [ ] README badges added
- [ ] CI/CD configured (optional)

Happy publishing! 🚀
