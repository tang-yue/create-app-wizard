# 使用指南

## 快速开始

### 1. 运行交互式CLI

```bash
# 方式1：使用npm script
npm run dev

# 方式2：直接运行
node bin/index.js

# 方式3：全局安装后使用
npm install -g create-app-wizard
create-app

# 方式4：使用npx直接运行
npx create-app-wizard
```

### 2. 跟随交互提示

CLI会引导你完成以下步骤：

```
🚀 Welcome to create-app-wizard!

? What is the name of your project? my-awesome-app
? Select a project type: Full-stack Web App (Next.js + API)
? Choose your tech stack: Next.js + TypeScript + Tailwind
? Select additional features: ESLint, Prettier, Husky, Lint Staged, GitHub Actions
? Does this look good? Yes

📋 Project Configuration:
Project Name: my-awesome-app
Project Type: fullstack
Tech Stack: next-ts-tailwind
Features: eslint, prettier, husky, lint-staged, github-actions

Creating your project... ✓

🎉 Success! Your project has been created.

Next steps:
1. cd my-awesome-app
2. npm run dev  # Dependencies are already installed!

Happy coding! 🎊

ℹ️  For NestJS and Create React App projects, dependencies are installed automatically.
```

## 功能详解

### 项目类型选项

| 类型 | 描述 | 适用场景 |
|------|------|----------|
| 🔧 Full-stack Web App | Next.js + API 全栈应用 | 完整的Web应用开发 |
| ⚛️ React Frontend App | React 前端应用 | 单页应用开发 |
| 🟢 Node.js API Server | Node.js API 服务器 | 后端API开发 |
| 📱 Vue.js App | Vue.js 应用 | Vue生态系统开发 |

### 技术栈选择

#### Full-stack Web App
- **Next.js + TypeScript + Tailwind**: 现代化全栈开发
- **Nuxt.js + Vue 3**: Vue全栈开发

#### React Frontend App
- **React + TypeScript + Vite**: 现代化React开发
- **Create React App + TypeScript**: CRA开发

#### Node.js API Server
- **NestJS**: 企业级Node.js框架

#### Vue.js App
- **Vue 3 + TypeScript + Vite**: 现代化Vue开发
- **Nuxt 3**: Vue全栈框架

### 附加功能

| 功能 | 描述 | 作用 |
|------|------|------|
| 📦 npm | 使用npm作为包管理器 | 默认包管理器 |
| 📦 yarn | 使用yarn作为包管理器 | 快速包管理器 |
| 📦 pnpm | 使用pnpm作为包管理器 | 高效包管理器 |
| 🔧 ESLint | 代码质量检查 | 代码规范 |
| 🔧 Prettier | 代码格式化 | 代码美化 |
| 🔗 Husky | Git提交钩子 | 自动化质量检查 |
| 📋 Lint Staged | 增量代码检查 | 只检查变更文件 |
| 📚 Storybook | 组件文档工具 | UI组件开发 |
| 🚀 GitHub Actions | CI/CD配置 | 自动化部署 |

## 项目结构

### 真实项目结构 (使用官方工具)

根据你选择的技术栈，项目将使用对应的官方脚手架工具生成完整项目：

**Next.js 项目结构**:
```
my-next-app/
├── app/                  # Next.js 14 App Router
├── components/           # React 组件
├── lib/                  # 工具函数
├── public/               # 静态资源
├── tailwind.config.js    # Tailwind 配置
├── next.config.js        # Next.js 配置
├── package.json          # 完整依赖和脚本
└── README.md             # 官方文档
```

**Vue/Nuxt 项目结构**:
```
my-vue-app/
├── components/           # Vue 组件
├── pages/               # 页面路由
├── public/              # 静态资源
├── nuxt.config.ts       # Nuxt 配置
├── package.json         # 项目配置
└── README.md            # 项目文档
```

### package.json 配置

CLI 会根据你的选择动态配置 `package.json`：

#### 脚本配置
```json
{
  "scripts": {
    "dev": "next dev",           // 或其他框架的开发命令
    "build": "next build",       // 构建命令
    "start": "next start",       // 生产启动命令
    "lint": "next lint",         // ESLint 检查
    "lint:fix": "next lint --fix", // 自动修复
    "format": "prettier --write .", // 代码格式化
    "prepare": "husky install"   // Husky Git 钩子 (如果选择)
  }
}
```

#### 依赖配置
```json
{
  "dependencies": {
    // 框架核心依赖 (Next.js, Vue, React等)
    "next": "^14.0.0",
    "react": "^18.0.0",
    "react-dom": "^18.0.0"
  },
  "devDependencies": {
    // 代码质量工具 (如果选择)
    "eslint": "^8.0.0",
    "prettier": "^3.0.0",
    "husky": "^8.0.0",
    "lint-staged": "^13.0.0"
  }
}
```

## 自定义开发

### 添加新的项目类型

在 `bin/index.js` 中修改 `selectProjectType()` 函数：

```javascript
{
  type: 'list',
  name: 'projectType',
  message: 'Select a project type:',
  choices: [
    // 添加新的选项
    { name: '🆕 新项目类型', value: 'new-type' },
    // ... 现有选项
  ]
}
```

### 添加新的技术栈

在 `selectTechStack()` 函数中添加对应的选项：

```javascript
const techStackOptions = {
  'new-type': [
    { name: '新技术的描述', value: 'new-tech-stack' }
  ],
  // ... 其他类型
};
```

### 自定义模板生成

修改 `createProjectFiles()` 函数来生成不同类型的文件：

```javascript
async function createProjectFiles(config, projectPath) {
  // 根据config.techStack生成不同的文件
  if (config.techStack === 'new-tech-stack') {
    // 生成特定于新技术的文件
  }
}
```

## 故障排除

### 常见问题

#### 1. chalk颜色不显示
```bash
# 检查终端是否支持颜色
echo $TERM
# 或者强制启用颜色
export FORCE_COLOR=1
```

#### 2. inquirer交互异常
```bash
# 检查Node.js版本
node --version
# 需要Node.js >= 16
```

#### 3. 权限问题
```bash
# 确保脚本可执行
chmod +x bin/index.js
```

### 调试模式

```bash
# 启用详细日志
DEBUG=* npm run dev
```

## 技术栈

- **Inquirer.js**: 交互式命令行界面
- **Chalk**: 终端颜色输出
- **Ora**: 加载动画
- **fs-extra**: 增强的文件系统操作

## 许可证

MIT License
