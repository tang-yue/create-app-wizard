#!/usr/bin/env node

const inquirer = require('inquirer');
const chalk = require('chalk');
const ora = require('ora');
const fs = require('fs-extra');
const path = require('path');
const { execSync } = require('child_process');

// 欢迎信息
function showWelcome() {
  console.log(chalk.blue.bold('🚀 Welcome to create-app-wizard!'));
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
        { name: '📱 Vue.js App', value: 'vue' }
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
      { name: 'Nuxt.js + Vue 3', value: 'nuxt-vue3' }
    ],
    react: [
      { name: 'React + TypeScript + Vite', value: 'react-ts-vite' },
      { name: 'Create React App + TypeScript（Webpack）', value: 'cra-ts' }
    ],
    api: [
      { name: 'NestJS', value: 'nestjs' }
    ],
    vue: [
      { name: 'Vue 3 + TypeScript + Vite', value: 'vue3-ts-vite' },
      { name: 'Nuxt 3', value: 'nuxt3' }
    ],
  };

  const answers = await inquirer.prompt([
    {
      type: 'list',
      name: 'techStack',
      message: 'Choose your tech stack:',
      choices: techStackOptions[projectType]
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
    { name: '🔗 Git Hooks (husky)', value: 'husky' },
    { name: '📋 Lint Staged', value: 'lint-staged' },
    { name: '📚 Storybook', value: 'storybook' },
    { name: '🚀 GitHub Actions CI', value: 'github-actions' }
  ];

  // 企业级项目默认包含Git Hooks和Lint Staged
  const defaults = ['eslint', 'prettier', 'husky', 'lint-staged'];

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

    // 对于某些技术栈，自动安装依赖
    const shouldAutoInstall = ['nestjs', 'cra-ts'].includes(config.techStack);
    if (shouldAutoInstall) {
      spinner.text = 'Installing dependencies...';
      await installDependencies(config, projectPath);
    }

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

    case 'nuxt-vue3':
      return `npx nuxi@latest init ${projectName}`;

    case 'nuxt3':
      return `npm create nuxt@latest ${projectName}`;

    case 'react-ts-vite':
      return `npm create vite@latest ${projectName} -- --template react-ts`;

    case 'vue3-ts-vite':
      return `npm create vite@latest ${projectName} -- --template vue-ts`;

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

    // Next.js已经内置了测试相关的脚本

    // 写回package.json
    await fs.writeFile(packageJsonPath, JSON.stringify(packageJson, null, 2));

  } catch (error) {
    console.warn('⚠️  Could not add extra Next.js configuration:', error.message);
  }
}

// Vite额外配置
async function addViteExtraConfig(config, projectPath) {
  try {
    // 如果用户选择了ESLint，添加适合项目类型的ESLint配置
    if (config.features.includes('eslint')) {
      let eslintConfig;

      // 根据技术栈生成不同的ESLint配置
      if (config.techStack.includes('react')) {
        // React项目的ESLint配置
        eslintConfig = `module.exports = {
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
      } else if (config.techStack.includes('vue')) {
        // Vue项目的ESLint配置
        eslintConfig = `module.exports = {
  root: true,
  env: { browser: true, es2020: true, node: true },
  extends: [
    'eslint:recommended',
    'plugin:@typescript-eslint/recommended',
    'plugin:vue/vue3-essential',
    '@vue/eslint-config-typescript',
  ],
  ignorePatterns: ['dist', '.eslintrc.cjs'],
  parser: 'vue-eslint-parser',
  parserOptions: {
    parser: '@typescript-eslint/parser',
    sourceType: 'module',
    ecmaVersion: 2020,
    requireConfigFile: false,
    extraFileExtensions: ['.vue'],
  },
  plugins: ['vue'],
  rules: {
    'vue/multi-word-component-names': 'off',
  },
}
`;
      }

      if (eslintConfig) {
      // ESLint 支持多种配置文件名，按优先级查找:
      // 1. eslint.config.js (新格式)
      // 2. eslint.config.mjs
      // 3. eslint.config.cjs
      // 4. .eslintrc.js
      // 5. .eslintrc.cjs (我们选择这个)
      // 6. .eslintrc.yaml/yml
      // 7. .eslintrc.json
      const eslintPath = path.join(projectPath, '.eslintrc.cjs');
      if (!await fs.pathExists(eslintPath)) {
        await fs.writeFile(eslintPath, eslintConfig);
      }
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

    // 检查是否需要添加额外的工具配置
    const packageJsonPath = path.join(projectPath, 'package.json');

    if (await fs.pathExists(packageJsonPath)) {
      const packageJson = JSON.parse(await fs.readFile(packageJsonPath, 'utf8'));
      let needsUpdate = false;

      // 初始化scripts对象
      if (!packageJson.scripts) packageJson.scripts = {};

      // 如果用户选择了ESLint，添加ESLint脚本（如果不存在）
      if (config.features.includes('eslint')) {
        if (!packageJson.scripts.lint) {
          packageJson.scripts.lint = 'eslint . --ext .js,.jsx,.ts,.tsx';
          packageJson.scripts['lint:fix'] = 'eslint . --ext .js,.jsx,.ts,.tsx --fix';
          needsUpdate = true;
        }
        // 确保ESLint依赖存在（有些脚手架可能没有包含）
        if (!packageJson.devDependencies) packageJson.devDependencies = {};
        if (!packageJson.devDependencies.eslint) {
          packageJson.devDependencies.eslint = '^8.0.0';
          needsUpdate = true;
        }
      }

      // 如果用户选择了Prettier，添加配置和脚本（Prettier通常不在脚手架中）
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

        if (!packageJson.scripts['format']) {
          packageJson.scripts.format = 'prettier --write .';
          packageJson.scripts['format:check'] = 'prettier --check .';
          needsUpdate = true;
        }
        // 添加Prettier依赖（通常不在脚手架中）
        if (!packageJson.devDependencies.prettier) {
          packageJson.devDependencies.prettier = '^3.0.0';
          needsUpdate = true;
        }
      }


      // 如果用户选择了Husky，设置Git hooks
      if (config.features.includes('husky')) {
        if (!packageJson.devDependencies) packageJson.devDependencies = {};
        if (!packageJson.devDependencies.husky) {
          packageJson.devDependencies.husky = '^8.0.0';

          // 添加prepare脚本用于初始化husky
          packageJson.scripts.prepare = 'husky install';
          packageJson.scripts['postinstall'] = 'husky install || true';
          needsUpdate = true;
        }
      }

      // 如果用户选择了lint-staged，配置lint-staged
      if (config.features.includes('lint-staged')) {
        if (!packageJson.devDependencies) packageJson.devDependencies = {};
        if (!packageJson.devDependencies['lint-staged']) {
          packageJson.devDependencies['lint-staged'] = '^13.0.0';

          // 配置lint-staged规则
          packageJson['lint-staged'] = {
            '*.{js,jsx,ts,tsx}': [
              'eslint --fix',
              'prettier --write'
            ],
            '*.{json,css,md}': [
              'prettier --write'
            ]
          };
          needsUpdate = true;
        }
      }

      // 如果需要更新package.json
      if (needsUpdate) {
        await fs.writeFile(packageJsonPath, JSON.stringify(packageJson, null, 2));
      }

      // 设置Husky hooks（如果选择了husky）
      if (config.features.includes('husky')) {
        await setupHuskyHooks(projectPath);
      }
    }

  } catch (error) {
    console.warn('⚠️  Could not add common configuration:', error.message);
  }
}

// 自动安装依赖
async function installDependencies(config, projectPath) {
  const { execSync } = require('child_process');

  try {
    const packageManager = getPackageManager(config);
    const installCmd = packageManager === 'yarn' ? 'yarn install' : `${packageManager} install`;

    console.log(`\n📦 Running: ${installCmd}`);

    // 执行安装命令
    execSync(installCmd, {
      cwd: projectPath,
      stdio: 'inherit',
      env: { ...process.env, FORCE_COLOR: '1' }
    });

    console.log('✅ Dependencies installed successfully');

    // 如果选择了husky，自动运行prepare
    if (config.features.includes('husky')) {
      const runCmd = packageManager === 'yarn' ? 'yarn run' : `${packageManager} run`;
      console.log(`\n🔗 Running: ${runCmd} prepare`);

      execSync(`${runCmd} prepare`, {
        cwd: projectPath,
        stdio: 'inherit',
        env: { ...process.env, FORCE_COLOR: '1' }
      });

      console.log('✅ Husky Git hooks initialized');
    }

  } catch (error) {
    console.warn('⚠️  Could not install dependencies automatically:', error.message);
    console.log('💡 You can install dependencies manually later with your chosen package manager');
  }
}

// 设置Husky Git hooks
async function setupHuskyHooks(projectPath) {
  try {
    // 创建.husky目录
    const huskyDir = path.join(projectPath, '.husky');
    await fs.ensureDir(huskyDir);

    // 创建pre-commit hook
    const preCommitHook = `#!/usr/bin/env sh
. "$(dirname -- "$0")/_/husky.sh"

npx lint-staged
`;

    const preCommitPath = path.join(huskyDir, 'pre-commit');
    await fs.writeFile(preCommitPath, preCommitHook);

    // 设置执行权限
    try {
      await fs.chmod(preCommitPath, '755');
    } catch (error) {
      // Windows系统可能不支持chmod，忽略错误
    }

    console.log('✅ Git hooks configured with Husky');

  } catch (error) {
    console.warn('⚠️  Could not setup Husky hooks:', error.message);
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

A ${config.projectType} project created with create-app-wizard.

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
// Created with create-app-wizard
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

// 获取用户选择的包管理器
function getPackageManager(config) {
  if (config.features.includes('pnpm')) return 'pnpm';
  if (config.features.includes('yarn')) return 'yarn';
  return 'npm'; // 默认npm
}

// 显示后续步骤
function showNextSteps(config) {
  console.log('\n🎉 Success! Your project has been created.');
  console.log('\nNext steps:');

  const packageManager = getPackageManager(config);
  const installCmd = `${packageManager} install`;
  const runCmd = `${packageManager} run`;

  const steps = [
    `cd ${config.projectName}`,
    `${runCmd} dev`
  ];

  // 检查是否已经自动安装了依赖
  const autoInstalled = ['nestjs', 'cra-ts'].includes(config.techStack);
  const needsManualInstall = !autoInstalled;

  // 如果需要手动安装依赖
  if (needsManualInstall) {
    steps.splice(1, 0, installCmd);
  }

  // 如果选择了husky但没有自动安装，需要先运行prepare来初始化git hooks
  if (config.features.includes('husky') && needsManualInstall) {
    steps.splice(2, 0, `${runCmd} prepare  # Initialize Husky Git hooks`);
  }

  steps.forEach((step, index) => {
    console.log(`${index + 1}. ${chalk.cyan.bold(step)}`);
  });

  // 显示技术栈特定的命令
  const extraCommands = getExtraCommands(config);
  extraCommands.forEach((cmd, index) => {
    console.log(`${steps.length + index + 1}. ${chalk.cyan.bold(cmd)}`);
  });

  // 如果设置了Git hooks，给出提示
  if (config.features.includes('husky') && config.features.includes('lint-staged')) {
    console.log('\n🔗 Git hooks are now active! Code will be automatically linted and formatted before each commit.');
  }

  console.log('\nHappy coding! 🎊');
}

// 获取技术栈特定的额外命令
function getExtraCommands(config) {
  const commands = [];
  const packageManager = getPackageManager(config);
  const runCmd = `${packageManager} run`;

  switch (config.techStack) {
    case 'next-ts-tailwind':
      commands.push(`${runCmd} lint (to run ESLint)`);
      break;

    case 'nestjs':
      commands.push(`${runCmd} start:dev (to run in development mode)`);
      break;

    case 'nuxt-vue3':
    case 'nuxt3':
      commands.push(`${runCmd} dev (to start development server)`);
      commands.push(`${runCmd} build (to build for production)`);
      break;

    default:
      if (config.features.includes('eslint')) {
        commands.push(`${runCmd} lint (to run ESLint)`);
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
