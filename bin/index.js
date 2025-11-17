#!/usr/bin/env node

const inquirer = require('inquirer');
const chalk = require('chalk');
const ora = require('ora');
const fs = require('fs-extra');
const path = require('path');
const { execSync } = require('child_process');

// 欢迎信息
function showWelcome() {
  console.log(chalk.blue.bold('🚀 Welcome to Interactive CLI Demo!'));
  console.log(chalk.gray('Create your project with interactive prompts\n'));
}

// 检查项目名称
async function getProjectName() {
  const answers = await inquirer.prompt([
    {
      type: 'input',
      name: 'projectName',
      message: 'What is the name of your project?',
      default: 'my-awesome-project',
      validate: (input) => {
        if (!input.trim()) {
          return 'Project name cannot be empty';
        }
        if (!/^[a-zA-Z0-9-_]+$/.test(input)) {
          return 'Project name can only contain letters, numbers, hyphens, and underscores';
        }
        return true;
      }
    }
  ]);
  return answers.projectName;
}

// 选择项目类型
async function selectProjectType() {
  const answers = await inquirer.prompt([
    {
      type: 'list',
      name: 'projectType',
      message: 'Select a project type:',
      choices: [
        { name: '🔧 Full-stack Web App (Next.js + API)', value: 'fullstack' },
        { name: '⚛️  React Frontend App', value: 'react' },
        { name: '🟢 Node.js API Server', value: 'api' },
        { name: '📱 Vue.js App', value: 'vue' },
        { name: '🎯 Minimal JavaScript Project', value: 'minimal' }
      ]
    }
  ]);
  return answers.projectType;
}

// 选择技术栈
async function selectTechStack(projectType) {
  const techStackOptions = {
    fullstack: [
      { name: 'Next.js + TypeScript + Tailwind', value: 'next-ts-tailwind' },
      { name: 'Next.js + JavaScript + CSS', value: 'next-js-css' },
      { name: 'Nuxt.js + Vue 3', value: 'nuxt-vue3' }
    ],
    react: [
      { name: 'React + TypeScript + Vite', value: 'react-ts-vite' },
      { name: 'React + JavaScript + Vite', value: 'react-js-vite' },
      { name: 'Create React App + TypeScript', value: 'cra-ts' }
    ],
    api: [
      { name: 'Express + TypeScript', value: 'express-ts' },
      { name: 'Fastify + TypeScript', value: 'fastify-ts' },
      { name: 'NestJS', value: 'nestjs' }
    ],
    vue: [
      { name: 'Vue 3 + TypeScript + Vite', value: 'vue3-ts-vite' },
      { name: 'Vue 3 + JavaScript + Vite', value: 'vue3-js-vite' },
      { name: 'Nuxt 3', value: 'nuxt3' }
    ],
    minimal: [
      { name: 'Vanilla JavaScript', value: 'vanilla-js' },
      { name: 'Node.js + TypeScript', value: 'node-ts' }
    ]
  };

  const answers = await inquirer.prompt([
    {
      type: 'list',
      name: 'techStack',
      message: 'Choose your tech stack:',
      choices: techStackOptions[projectType] || techStackOptions.minimal
    }
  ]);
  return answers.techStack;
}

// 选择附加功能
async function selectFeatures(techStack) {
  const featureOptions = [
    { name: '📦 Package Manager: npm', value: 'npm' },
    { name: '📦 Package Manager: yarn', value: 'yarn' },
    { name: '📦 Package Manager: pnpm', value: 'pnpm' },
    { name: '🔧 ESLint', value: 'eslint' },
    { name: '🔧 Prettier', value: 'prettier' },
    { name: '🧪 Testing (Jest)', value: 'jest' },
    { name: '📚 Storybook', value: 'storybook' },
    { name: '🚀 GitHub Actions CI', value: 'github-actions' }
  ];

  // 根据技术栈调整默认选择
  const defaults = ['eslint', 'prettier'];
  if (techStack.includes('ts') || techStack.includes('typescript')) {
    defaults.push('jest');
  }

  const answers = await inquirer.prompt([
    {
      type: 'checkbox',
      name: 'features',
      message: 'Select additional features:',
      choices: featureOptions,
      default: defaults
    }
  ]);
  return answers.features;
}

// 确认配置
async function confirmConfig(config) {
  console.log('\n📋 Project Configuration:');
  console.log(`Project Name: ${chalk.cyan.bold(config.projectName)}`);
  console.log(`Project Type: ${chalk.cyan.bold(config.projectType)}`);
  console.log(`Tech Stack: ${chalk.cyan.bold(config.techStack)}`);
  console.log(`Features: ${chalk.cyan.bold(config.features.join(', '))}`);

  const answers = await inquirer.prompt([
    {
      type: 'confirm',
      name: 'confirmed',
      message: 'Does this look good?',
      default: true
    }
  ]);

  if (!answers.confirmed) {
    console.log('❌ Setup cancelled.');
    process.exit(0);
  }
}

// 创建项目
async function createProject(config) {
  const spinner = ora('Creating your project...').start();

  try {
    const projectPath = path.resolve(process.cwd(), config.projectName);

    // 检查目录是否已存在
    if (await fs.pathExists(projectPath)) {
      spinner.fail(`Directory ${config.projectName} already exists!`);
      process.exit(1);
    }

    // 根据技术栈调用相应的脚手架工具
    await createProjectWithScaffolding(config, projectPath);

    spinner.succeed('Project created successfully!');

    // 显示后续步骤
    showNextSteps(config);

  } catch (error) {
    spinner.fail('Failed to create project');
    console.error(error);
    process.exit(1);
  }
}

// 使用脚手架工具创建项目
async function createProjectWithScaffolding(config, projectPath) {
  const { execSync } = require('child_process');

  // 根据技术栈生成相应的脚手架命令
  const scaffoldingCommand = getScaffoldingCommand(config);

  if (!scaffoldingCommand) {
    // 如果没有对应的脚手架工具，回退到手动创建
    console.log('⚠️  No scaffolding tool available, creating basic project...');
    await createProjectFiles(config, projectPath);
    return;
  }

  try {
    console.log(`\n🔧 Executing: ${scaffoldingCommand}`);
    console.log(`📁 Target directory: ${projectPath}\n`);

    // 执行脚手架命令
    execSync(scaffoldingCommand, {
      cwd: path.dirname(projectPath),
      stdio: 'inherit',
      env: { ...process.env, FORCE_COLOR: '1' }
    });

    // 等待一下确保文件都写入了
    await new Promise(resolve => setTimeout(resolve, 1000));

    // 检查项目是否成功创建
    if (!await fs.pathExists(projectPath)) {
      throw new Error('Project directory was not created');
    }

    // 为某些技术栈添加额外配置
    await addExtraConfigurations(config, projectPath);

    console.log(`\n✅ Project ${config.projectName} created successfully!`);

  } catch (error) {
    console.error(`\n❌ Failed to create project with scaffolding tool: ${error.message}`);
    console.log('\n🔄 Falling back to basic project creation...');

    // 回退到手动创建
    await createProjectFiles(config, projectPath);
  }
}

// 获取脚手架命令
function getScaffoldingCommand(config) {
  const { projectName } = config;
  const cwd = process.cwd();

  switch (config.techStack) {
    case 'next-ts-tailwind':
      return `npx create-next-app@latest ${projectName} --ts --tailwind --eslint --app --src-dir --import-alias "@/*"`;

    case 'next-js-css':
      return `npx create-next-app@latest ${projectName} --js --eslint --app --src-dir`;

    case 'nuxt-vue3':
      return `npx nuxi@latest init ${projectName}`;

    case 'nuxt3':
      return `npm create nuxt@latest ${projectName}`;

    case 'react-ts-vite':
      return `npm create vite@latest ${projectName} -- --template react-ts`;

    case 'react-js-vite':
      return `npm create vite@latest ${projectName} -- --template react`;

    case 'vue3-ts-vite':
      return `npm create vite@latest ${projectName} -- --template vue-ts`;

    case 'vue3-js-vite':
      return `npm create vite@latest ${projectName} -- --template vue`;

    case 'cra-ts':
      return `npx create-react-app ${projectName} --template typescript`;

    case 'nestjs':
      return `npx @nestjs/cli new ${projectName} --skip-git --skip-install`;

    default:
      return null; // 没有对应的脚手架工具
  }
}

// 添加额外配置
async function addExtraConfigurations(config, projectPath) {
  // 为某些技术栈添加额外配置或修改现有配置

  if (config.techStack === 'next-ts-tailwind') {
    // Next.js项目可能需要额外配置
    await addNextJsExtraConfig(config, projectPath);
  }

  if (config.techStack.includes('vite')) {
    // Vite项目可能需要额外配置
    await addViteExtraConfig(config, projectPath);
  }

  // 添加通用配置
  await addCommonExtraConfig(config, projectPath);
}

// Next.js额外配置
async function addNextJsExtraConfig(config, projectPath) {
  try {
    // 读取现有的package.json
    const packageJsonPath = path.join(projectPath, 'package.json');
    if (!await fs.pathExists(packageJsonPath)) return;

    const packageJson = JSON.parse(await fs.readFile(packageJsonPath, 'utf8'));

    // 添加一些有用的脚本
    if (!packageJson.scripts) packageJson.scripts = {};
    packageJson.scripts['lint:fix'] = 'next lint --fix';
    packageJson.scripts['type-check'] = 'tsc --noEmit';

    // 如果用户选择了额外的功能，添加相应配置
    if (config.features.includes('jest')) {
      packageJson.scripts['test'] = 'jest';
      packageJson.scripts['test:watch'] = 'jest --watch';
    }

    // 写回package.json
    await fs.writeFile(packageJsonPath, JSON.stringify(packageJson, null, 2));

  } catch (error) {
    console.warn('⚠️  Could not add extra Next.js configuration:', error.message);
  }
}

// Vite额外配置
async function addViteExtraConfig(config, projectPath) {
  try {
    // 如果用户选择了ESLint，添加ESLint配置
    if (config.features.includes('eslint')) {
      const eslintConfig = `module.exports = {
  root: true,
  env: { browser: true, es2020: true },
  extends: [
    'eslint:recommended',
    'plugin:@typescript-eslint/recommended',
    'plugin:react-hooks/recommended',
  ],
  ignorePatterns: ['dist', '.eslintrc.cjs'],
  parser: '@typescript-eslint/parser',
  plugins: ['react-refresh'],
  rules: {
    'react-refresh/only-export-components': [
      'warn',
      { allowConstantExport: true },
    ],
  },
}
`;

      const eslintPath = path.join(projectPath, '.eslintrc.cjs');
      if (!await fs.pathExists(eslintPath)) {
        await fs.writeFile(eslintPath, eslintConfig);
      }
    }

  } catch (error) {
    console.warn('⚠️  Could not add extra Vite configuration:', error.message);
  }
}

// 通用额外配置
async function addCommonExtraConfig(config, projectPath) {
  try {
    // 添加.editorconfig
    const editorConfig = `# EditorConfig is awesome: https://EditorConfig.org

# top-most EditorConfig file
root = true

# All files
[*]
indent_style = space
indent_size = 2
end_of_line = lf
charset = utf-8
trim_trailing_whitespace = true
insert_final_newline = true

# Markdown
[*.md]
trim_trailing_whitespace = false

# YAML
[*.{yml,yaml}]
indent_size = 2
`;

    await fs.writeFile(path.join(projectPath, '.editorconfig'), editorConfig);

    // 如果用户选择了Prettier，添加配置
    if (config.features.includes('prettier')) {
      const prettierConfig = `{
  "semi": true,
  "trailingComma": "es5",
  "singleQuote": true,
  "printWidth": 80,
  "tabWidth": 2,
  "useTabs": false
}
`;

      await fs.writeFile(path.join(projectPath, '.prettierrc'), prettierConfig);
    }

  } catch (error) {
    console.warn('⚠️  Could not add common configuration:', error.message);
  }
}

// 生成package.json
function generatePackageJson(config) {
  const basePackage = {
    name: config.projectName,
    version: '0.1.0',
    description: `A ${config.projectType} project created with interactive CLI`,
    main: 'index.js',
    scripts: {
      dev: 'npm run start',
      start: 'node index.js'
    },
    keywords: [config.projectType, config.techStack],
    author: '',
    license: 'MIT'
  };

  // 根据技术栈添加依赖
  const dependencies = {};
  const devDependencies = {};

  // ESLint
  if (config.features.includes('eslint')) {
    devDependencies['eslint'] = '^8.0.0';
  }

  // Prettier
  if (config.features.includes('prettier')) {
    devDependencies['prettier'] = '^3.0.0';
  }

  // Jest
  if (config.features.includes('jest')) {
    devDependencies['jest'] = '^29.0.0';
  }

  // 添加到package.json
  if (Object.keys(dependencies).length > 0) {
    basePackage.dependencies = dependencies;
  }
  if (Object.keys(devDependencies).length > 0) {
    basePackage.devDependencies = devDependencies;
  }

  return basePackage;
}

// 创建项目文件
async function createProjectFiles(config, projectPath) {
  // 创建README.md
  const readme = `# ${config.projectName}

A ${config.projectType} project created with Interactive CLI Demo.

## Tech Stack
- ${config.techStack}
- Features: ${config.features.join(', ')}

## Getting Started

\`\`\`bash
cd ${config.projectName}
npm install
npm run dev
\`\`\`

## Project Structure

This project was created with the following structure:

\`\`\`
${config.projectName}/
├── package.json
├── README.md
└── src/
    └── index.js
\`\`\`
`;

  await fs.writeFile(path.join(projectPath, 'README.md'), readme);

  // 创建src目录
  const srcPath = path.join(projectPath, 'src');
  await fs.ensureDir(srcPath);

  // 创建主入口文件
  const mainContent = `// ${config.projectName}
// Created with Interactive CLI Demo
// Tech Stack: ${config.techStack}
// Features: ${config.features.join(', ')}

console.log('🚀 ${config.projectName} is running!');
console.log('Tech Stack: ${config.techStack}');
console.log('Features: ${config.features.join(', ')}');
`;

  await fs.writeFile(path.join(srcPath, 'index.js'), mainContent);

  // 创建.gitignore
  const gitignore = `node_modules/
.env
.DS_Store
*.log
dist/
build/
coverage/
`;

  await fs.writeFile(path.join(projectPath, '.gitignore'), gitignore);
}

// 显示后续步骤
function showNextSteps(config) {
  console.log('\n🎉 Success! Your project has been created.');
  console.log('\nNext steps:');

  const steps = [
    `cd ${config.projectName}`,
    'npm run dev'
  ];

  // 对于某些脚手架工具，可能需要先安装依赖
  const needsInstall = ['nestjs', 'cra-ts'].includes(config.techStack);

  if (needsInstall) {
    steps.splice(1, 0, 'npm install');
  }

  steps.forEach((step, index) => {
    console.log(`${index + 1}. ${chalk.cyan.bold(step)}`);
  });

  // 显示技术栈特定的命令
  const extraCommands = getExtraCommands(config);
  extraCommands.forEach((cmd, index) => {
    console.log(`${steps.length + index + 1}. ${chalk.cyan.bold(cmd)}`);
  });

  console.log('\nHappy coding! 🎊');
}

// 获取技术栈特定的额外命令
function getExtraCommands(config) {
  const commands = [];

  switch (config.techStack) {
    case 'next-ts-tailwind':
    case 'next-js-css':
      commands.push('npm run lint (to run ESLint)');
      if (config.features.includes('jest')) {
        commands.push('npm run test (to run tests)');
      }
      break;

    case 'nestjs':
      commands.push('npm run start:dev (to run in development mode)');
      commands.push('npm run test (to run tests)');
      break;

    case 'nuxt-vue3':
    case 'nuxt3':
      commands.push('npm run dev (to start development server)');
      commands.push('npm run build (to build for production)');
      break;

    default:
      if (config.features.includes('eslint')) {
        commands.push('npm run lint (to run ESLint)');
      }
      if (config.features.includes('jest')) {
        commands.push('npm run test (to run tests)');
      }
      break;
  }

  return commands;
}

// 主函数
async function main() {
  try {
    showWelcome();

    const projectName = await getProjectName();
    const projectType = await selectProjectType();
    const techStack = await selectTechStack(projectType);
    const features = await selectFeatures(techStack);

    const config = {
      projectName,
      projectType,
      techStack,
      features
    };

    await confirmConfig(config);
    await createProject(config);

  } catch (error) {
    console.error('❌ An error occurred:', error.message);
    process.exit(1);
  }
}

// 运行主函数
main();
