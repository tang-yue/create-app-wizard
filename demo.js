// 演示脚本 - 模拟用户输入来展示CLI流程
// 这是一个自动演示脚本，用于展示CLI的交互体验

const { spawn } = require('child_process');
const path = require('path');

console.log('🎬 Interactive CLI Demo - 自动演示');
console.log('=====================================\n');

// 模拟用户输入的步骤
const inputs = [
  'demo-project',  // 项目名称
  '\n',             // 选择第一个选项 (Full-stack)
  '\n',             // 选择第一个技术栈
  ' \n',            // 选择默认功能 (空格选择，换行确认)
  'y\n'             // 确认配置
];

console.log('即将运行: node bin/index.js');
console.log('模拟输入: 项目名=demo-project, 选择默认选项\n');

const cli = spawn('node', ['bin/index.js'], {
  cwd: __dirname,
  stdio: ['pipe', 'inherit', 'inherit']
});

// 模拟用户输入
let inputIndex = 0;
setTimeout(() => {
  inputs.forEach((input, index) => {
    setTimeout(() => {
      if (inputIndex < inputs.length) {
        cli.stdin.write(inputs[inputIndex]);
        inputIndex++;
      }
    }, index * 2000); // 每2秒输入一次
  });
}, 1000);

// 监听进程结束
cli.on('close', (code) => {
  console.log(`\n🎉 Demo completed with exit code: ${code}`);
  if (code === 0) {
    console.log('✅ CLI demo successfully created a project!');
    console.log('📁 Check the "demo-project" folder that was created.');
  }
});

cli.on('error', (error) => {
  console.error('❌ Error running demo:', error);
});
