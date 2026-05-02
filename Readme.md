# Unified Workspace - 项目管理系统

一个基于 **TypeScript + Swift + Rust** 的高度融合项目管理系统，将文档、白板和数据库无缝集成到一个统一平台中。

## 技术栈

### 后端 (Rust)
- **框架**: Actix-web (高性能Web框架)
- **数据库**: SQLite (sqlx ORM)
- **特性**: RESTful API, 实时同步, 数据持久化

### 前端 (TypeScript + Next.js)
- **框架**: Next.js 14 (App Router)
- **UI**: React 18 + Tailwind CSS
- **状态管理**: Zustand
- **富文本**: React Quill
- **拖拽**: @dnd-kit
- **图标**: Lucide React

### 可选 (Swift)
- 原生 macOS / iOS 客户端 (可后续开发)

## 功能特性

### 文档管理
- 富文本编辑器 (支持多种格式)
- 版本控制
- 自动保存
- 实时协作基础架构

### 白板/绘图
- Canvas 驱动的绘图系统
- 支持多种图形元素: 矩形、圆形、线条、箭头、文本、便签、自由绘制
- 自定义颜色和样式
- 元素层级管理

### 任务管理
- 看板视图 (支持拖拽排序)
- 状态跟踪 (待办 / 进行中 / 审查中 / 已完成 / 已阻塞)
- 优先级管理
- 截止日期设置

### 统一工作空间
- 多工作空间支持
- 侧边栏导航
- 实时数据同步
- 深色主题

## 项目结构

```
session4/
├── src/                    # Rust 后端
│   ├── db/                # 数据库连接和迁移
│   ├── errors/            # 错误处理
│   ├── handlers/          # API 处理器
│   │   ├── document.rs
│   │   ├── whiteboard.rs
│   │   ├── task.rs
│   │   └── workspace.rs
│   ├── models/            # 数据模型
│   ├── routes/            # 路由定义
│   └── main.rs            # 入口文件
│
├── frontend/              # Next.js 前端
│   ├── src/
│   │   ├── app/           # Next.js App Router
│   │   ├── components/    # React 组件
│   │   │   ├── document/  # 文档编辑器
│   │   │   ├── whiteboard/ # 白板编辑器
│   │   │   ├── task/      # 任务看板
│   │   │   ├── ui/        # 基础UI组件
│   │   │   └── workspace/ # 工作空间
│   │   ├── lib/           # 工具函数和API
│   │   ├── store/         # Zustand 状态管理
│   │   └── types/         # TypeScript 类型定义
│   └── ...配置文件
│
├── Cargo.toml            # Rust 依赖
└── package.json          # 前端依赖
```

## 快速开始

### 前置要求
- Rust 1.70+
- Node.js 18+
- npm 或 yarn

### 步骤 1: 安装依赖

**后端:**
```bash
# 首次运行需要安装 Rust 工具链
# https://www.rust-lang.org/tools/install

# 构建后端
cargo build
```

**前端:**
```bash
cd frontend
npm install
# 或
yarn install
```

### 步骤 2: 启动服务

**启动后端 (端口 8080):**
```bash
cargo run
```

**启动前端 (端口 3000):**
```bash
cd frontend
npm run dev
# 或
yarn dev
```

### 步骤 3: 访问应用
- 前端: http://localhost:3000
- 后端 API: http://localhost:8080

## API 端点

### 工作空间
- `GET /api/workspaces` - 列出所有工作空间
- `POST /api/workspaces` - 创建工作空间
- `GET /api/workspaces/:id` - 获取工作空间详情
- `PUT /api/workspaces/:id` - 更新工作空间
- `DELETE /api/workspaces/:id` - 删除工作空间

### 文档
- `GET /api/documents?workspace_id=:id` - 列出文档
- `POST /api/documents` - 创建文档
- `GET /api/documents/:id` - 获取文档
- `PUT /api/documents/:id` - 更新文档
- `DELETE /api/documents/:id` - 删除文档

### 白板
- `GET /api/whiteboards?workspace_id=:id` - 列出白板
- `POST /api/whiteboards` - 创建白板
- `GET /api/whiteboards/:id` - 获取白板
- `DELETE /api/whiteboards/:id` - 删除白板
- `GET /api/whiteboards/:id/elements` - 获取白板元素
- `POST /api/whiteboards/:id/elements` - 创建元素
- `PUT /api/whiteboards/:id/elements/:element_id` - 更新元素
- `DELETE /api/whiteboards/:id/elements/:element_id` - 删除元素

### 任务
- `GET /api/tasks?workspace_id=:id` - 列出任务
- `POST /api/tasks` - 创建任务
- `GET /api/tasks/:id` - 获取任务
- `PUT /api/tasks/:id` - 更新任务
- `DELETE /api/tasks/:id` - 删除任务

## 开发指南

### 添加新功能
1. 在 `src/models/` 定义数据模型
2. 在 `src/handlers/` 实现业务逻辑
3. 在 `src/routes/` 添加 API 路由
4. 在 `frontend/src/types/` 添加 TypeScript 类型
5. 在 `frontend/src/lib/api.ts` 添加 API 客户端
6. 在 `frontend/src/components/` 实现 UI 组件

### 数据模型关系
```
Workspace (1) ───→ (N) Document
         │
         ├───→ (N) Whiteboard ───→ (N) WhiteboardElement
         │
         └───→ (N) Task

User (1) ───→ (N) Workspace (owner)
```

## 待开发功能

### 高优先级
- [ ] 用户认证 (JWT)
- [ ] 实时协作 (WebSocket)
- [ ] 文件上传
- [ ] 搜索功能
- [ ] 导出功能

### 中优先级
- [ ] 权限管理
- [ ] 评论系统
- [ ] 通知系统
- [ ] 主题自定义
- [ ] 移动端优化

### 低优先级
- [ ] Swift 原生客户端
- [ ] WebAssembly 集成
- [ ] AI 辅助功能
- [ ] 插件系统

## 贡献指南

1. Fork 项目
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 打开 Pull Request

## 许可证

MIT License

## 联系方式

如有问题或建议，请提交 Issue。
