# 个人藏书管理

一个面向爱买书、借书和整理书架的普通读者的桌面应用。

## 功能模块

### 📚 书库
- 扫码或手动录入书籍信息（书名、作者、出版社、ISBN、购买价格、购买日期）
- 设置阅读状态（未读、在读、已读）
- 添加标签、评分、笔记
- 上传书籍封面图片
- 按状态、标签、关键词搜索筛选

### 📤 借阅
- 记录借出对象、借出日期、应还日期
- 启用归还提醒
- 标记已归还
- 查看逾期书籍
- 借阅历史记录

### 🗄️ 书架
- 按房间、柜子、层号定位书籍
- 可视化书架展示
- 设置书籍位置编号

### ⭐ 愿望单
- 添加想买的书籍
- 设置预估价格和单本预算
- 设置优先级（高/中/低）
- 设置总预算，实时显示预算使用情况
- 标记已购买

### 📊 统计
- 阅读进度环形图展示
- 阅读状态分布
- 年度购书统计
- 重复书籍提醒
- 借阅逾期提醒
- 数据导入导出（Excel 格式）

## 技术栈

- **框架**: Electron 32
- **前端**: Vue 3 + TypeScript
- **路由**: Vue Router 4
- **状态管理**: Pinia
- **数据库**: better-sqlite3
- **构建工具**: Vite 5
- **数据导入导出**: xlsx

## 安装与运行

```bash
# 安装依赖
npm install

# 开发模式运行
npm run dev

# 构建 Windows 安装包
npm run build:win

# 构建通用安装包
npm run build
```

## 项目结构

```
├── electron/              # Electron 主进程代码
│   ├── main.ts           # 主进程入口
│   ├── preload.ts        # 预加载脚本
│   └── database.ts       # SQLite 数据库操作
├── src/                   # 渲染进程（Vue）代码
│   ├── components/       # 公共组件
│   ├── views/            # 页面视图
│   ├── router/           # 路由配置
│   ├── styles/           # 全局样式
│   ├── App.vue           # 根组件
│   └── main.ts           # 入口文件
├── shared/                # 主进程与渲染进程共享的类型定义
├── public/                # 静态资源
└── package.json
```

## 数据存储

应用数据存储在用户数据目录下的 `library.db` SQLite 数据库文件中：
- Windows: `%APPDATA%/personal-library-manager/library.db`
- macOS: `~/Library/Application Support/personal-library-manager/library.db`
- Linux: `~/.config/personal-library-manager/library.db`
