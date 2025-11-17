#!/usr/bin/env node

const { execSync } = require('child_process');
const path = require('path');

const projectPath = path.dirname(__filename);
const remoteUrl = 'https://github.com/tang-yue/create-demo-cli.git';

console.log('🚀 Pushing interactive-cli project to GitHub...\n');

// 检查Git状态
try {
  console.log('📊 Checking Git status...');
  execSync('git status --porcelain', { cwd: projectPath, stdio: 'inherit' });
} catch (error) {
  console.log('❌ Git repository not found. Initializing...');
  execSync('git init', { cwd: projectPath, stdio: 'inherit' });

  // 创建 .gitignore 如果不存在
  const gitignorePath = path.join(projectPath, '.gitignore');
  const fs = require('fs');
  if (!fs.existsSync(gitignorePath)) {
    fs.writeFileSync(gitignorePath, '/node_modules\n');
  }
}

// 添加远程仓库
try {
  console.log('🔗 Adding remote repository...');
  execSync(`git remote add origin ${remoteUrl}`, { cwd: projectPath, stdio: 'inherit' });
} catch (error) {
  console.log('ℹ️  Remote origin might already exist. Updating...');
  try {
    execSync(`git remote set-url origin ${remoteUrl}`, { cwd: projectPath, stdio: 'inherit' });
  } catch (e) {
    console.log('⚠️  Could not update remote URL');
  }
}

// 添加所有文件
console.log('📁 Adding files to Git...');
execSync('git add .', { cwd: projectPath, stdio: 'inherit' });

// 提交更改
console.log('💾 Committing changes...');
try {
  execSync('git commit -m "feat: initial commit - interactive CLI demo tool"', { cwd: projectPath, stdio: 'inherit' });
} catch (error) {
  console.log('ℹ️  Nothing to commit or commit failed');
}

// 推送到GitHub
console.log('📤 Pushing to GitHub...');
try {
  execSync('git push -u origin main', { cwd: projectPath, stdio: 'inherit' });
  console.log('\n✅ Successfully pushed to GitHub!');
  console.log(`🔗 Repository: https://github.com/tang-yue/create-demo-cli`);
} catch (error) {
  console.log('\n⚠️  Push failed. Trying with master branch...');
  try {
    execSync('git push -u origin master', { cwd: projectPath, stdio: 'inherit' });
    console.log('\n✅ Successfully pushed to GitHub (master branch)!');
    console.log(`🔗 Repository: https://github.com/tang-yue/create-demo-cli`);
  } catch (e) {
    console.log('\n❌ Push failed. You may need to:');
    console.log('1. Check your GitHub credentials');
    console.log('2. Ensure you have push permissions to the repository');
    console.log('3. Try pushing manually:');
    console.log('   cd /Users/tangyue/personal/online-school/next-demo/interactive-cli');
    console.log('   git push -u origin main');
  }
}

console.log('\n🎉 Project setup complete!');
console.log('📦 Ready to publish to npm: npm publish');
