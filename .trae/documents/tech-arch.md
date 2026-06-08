## 1. 架构设计

本项目为纯前端单页应用，使用 localStorage 进行数据持久化存储，无需后端服务。

```mermaid
flowchart TD
    A["前端应用 (React + Vite)"] --> B["UI 组件层"]
    A --> C["状态管理层 (useState)"]
    A --> D["工具函数层"]
    D --> E["localStorage 持久化"]
    B --> F["名单录入组件"]
    B --> G["分组设置组件"]
    B --> H["抽签动画组件"]
    B --> I["结果展示组件"]
    B --> J["历史记录组件"]
```

## 2. 技术描述

- **前端框架**：React 18 + TypeScript
- **构建工具**：Vite 5
- **样式方案**：Tailwind CSS 3
- **动画方案**：CSS Animations + React 状态驱动
- **数据存储**：localStorage（浏览器本地存储）
- **图标方案**：Lucide React

## 3. 路由定义

| 路由 | 用途 |
|-----|------|
| / | 主页面，包含所有功能模块 |

本应用为单页应用，无多路由跳转。

## 4. 数据模型

### 4.1 数据模型定义

```mermaid
erDiagram
    GROUP_RESULT {
        string id PK "唯一标识"
        string createdAt "创建时间"
        number groupSize "每组人数"
        array groups "分组结果"
        array members "全部成员"
    }
```

### 4.2 数据结构说明

**分组结果 (GroupResult)**
```typescript
interface GroupResult {
  id: string;
  createdAt: string;
  groupSize: number;
  totalMembers: number;
  groups: string[][];
}
```

**历史记录存储**
- Key: `draw_history`
- Value: JSON 数组，存储所有分组记录，按时间倒序排列

## 5. 核心功能模块

### 5.1 名单录入模块
- 文本域输入，支持换行分隔
- 实时解析并去重
- 显示当前人数统计

### 5.2 分组算法模块
- Fisher-Yates 洗牌算法打乱顺序
- 按指定每组人数进行切分
- 处理不能整除的情况（最后一组人数较少）

### 5.3 抽签动画模块
- 姓名快速滚动动画
- 逐组揭晓动画
- 动画可配置时长

### 5.4 历史记录模块
- 保存分组结果到 localStorage
- 展示历史记录列表
- 支持展开/折叠详情
- 支持删除单条记录
- 支持清空全部历史
