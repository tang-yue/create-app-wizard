# create-demo-cli

[![npm version](https://badge.fury.io/js/create-demo-cli.svg)](https://badge.fury.io/js/create-demo-cli)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D16.0.0-brightgreen)](https://nodejs.org/)

Interactive CLI tool for creating projects with guided prompts, similar to `create-vue` or `create-react-app`. Create full-stack web apps, React/Vue applications, or Node.js APIs with ease!

## ✨ Features

- 🎯 **Interactive Project Creation** - Step-by-step guided setup
- 📋 **Multiple Project Types** - Full-stack, React, Vue, API, and minimal projects
- 🎨 **Tech Stack Options** - Choose from popular frameworks and tools
- ✅ **Configuration Preview** - Review settings before creating
- 📦 **Auto-Generate Structure** - Complete project setup with one command

## 🚀 Quick Start

### Install Globally

```bash
npm install -g create-demo-cli
```

### Create Your First Project

```bash
create-demo
```

Or use with npx:

```bash
npx create-demo-cli
```

## 📋 Supported Project Types

| Type | Description | Tech Stacks |
|------|-------------|-------------|
| 🔧 **Full-stack Web App** | Next.js + API backend | Next.js, Nuxt.js |
| ⚛️ **React Frontend App** | React single-page apps | React + Vite, CRA |
| 🟢 **Node.js API Server** | Backend API services | Express, Fastify, NestJS |
| 📱 **Vue.js App** | Vue.js applications | Vue 3 + Vite, Nuxt 3 |
| 🎯 **Minimal JavaScript** | Basic JS projects | Vanilla JS, Node.js |

## 🛠️ Additional Features

- **Package Managers**: npm, yarn, pnpm
- **Code Quality**: ESLint, Prettier
- **Testing**: Jest
- **Documentation**: Storybook
- **CI/CD**: GitHub Actions

## 📖 Example Usage

```bash
$ create-demo

🚀 Welcome to Interactive CLI Demo!

? What is the name of your project? my-awesome-app
? Select a project type: 🔧 Full-stack Web App (Next.js + API)
? Choose your tech stack: Next.js + TypeScript + Tailwind
? Select additional features: ESLint, Prettier, Jest
? Does this look good? Yes

📋 Project Configuration:
Project Name: my-awesome-app
Project Type: fullstack
Tech Stack: next-ts-tailwind
Features: eslint, prettier, jest

Creating your project... ✓

🎉 Success! Your project has been created.

Next steps:
1. cd my-awesome-app
2. npm install
3. npm run dev

Happy coding! 🎊
```

## ⚡ How It Works

### Real Scaffolding Integration

Unlike traditional CLI tools that generate basic files, `create-demo-cli` integrates with **official scaffolding tools**:

| Tech Stack | Scaffolding Tool | Command Example |
|------------|------------------|-----------------|
| Next.js + TS | `create-next-app` | `npx create-next-app@latest --typescript --tailwind` |
| React + Vite | `create-vite` | `npm create vite@latest --template react-ts` |
| Vue 3 + Vite | `create-vite` | `npm create vite@latest --template vue-ts` |
| Nuxt 3 | `nuxi` | `npx nuxi@latest init` |
| NestJS | `@nestjs/cli` | `npx @nestjs/cli new` |

### Smart Command Generation

The CLI automatically generates the appropriate command based on your selections:

```bash
# User selects: Next.js + TypeScript + Tailwind
# CLI executes:
npx create-next-app@latest my-project --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --yes
```

### Fallback Mechanism

If a scaffolding tool fails, the CLI automatically falls back to manual project creation, ensuring you always get a working project.

## 🏗️ Generated Project Structure

**Real Projects** (using official tools):

```
my-next-app/           # Created by create-next-app
├── app/              # Next.js 14 App Router
├── components/       # React components
├── lib/              # Utility functions
├── public/           # Static assets
├── tailwind.config.js # Tailwind configuration
├── next.config.js    # Next.js configuration
├── package.json      # Full dependencies & scripts
└── README.md         # Official documentation
```

**Fallback Projects** (manual creation):

```
my-basic-app/
├── src/
│   └── index.js      # Main entry point
├── package.json      # Basic configuration
├── README.md         # Project documentation
└── .gitignore        # Git ignore rules
```

## 🔧 Development

### Local Development

1. Clone the repository
```bash
git clone https://github.com/tangyue/create-demo-cli.git
cd create-demo-cli
```

2. Install dependencies
```bash
npm install
```

3. Run locally
```bash
npm run dev
```

### Testing

```bash
npm test
```

## 📚 API Reference

### Command Line Options

- `create-demo` - Start the interactive project creation wizard

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Inspired by [create-vue](https://github.com/vuejs/create-vue)
- Built with [inquirer.js](https://github.com/SBoudrias/Inquirer.js/)

## 📞 Support

If you have any questions or issues, please open an issue on [GitHub](https://github.com/tangyue/create-demo-cli/issues).

---

**Made with ❤️ by tangyue**