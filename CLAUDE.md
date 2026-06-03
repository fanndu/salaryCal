# 五险一金计算器 Web 应用 — 项目上下文

## 1. 项目目标

构建一个迷你的"五险一金"计算器 Web 应用。核心功能：根据员工工资数据和佛山市社保标准，计算公司为每位员工应缴纳的社保公积金费用，并将结果展示在前端页面。

## 2. 技术栈

| 层级 | 技术 |
|------|------|
| 前端框架 | Next.js (App Router) |
| UI / 样式 | Tailwind CSS，简约风格 |
| 后端 / 数据库 | Supabase (PostgreSQL) |
| 文件解析 | xlsx (SheetJS) — 用于解析上传的 Excel 文件 |

## 3. 数据库设计 (Supabase)

### 3.1 cities — 城市标准表

| 字段 | 类型 | 说明 |
|------|------|------|
| id | int (PK, 自增) | 主键 |
| city_name | text | 城市名，固定"佛山" |
| year | text | 年份，如 "2024" |
| base_min | int | 社保基数下限 |
| base_max | int | 社保基数上限 |
| rate | float | 简化综合缴纳比例，如 0.15 |

### 3.2 salaries — 员工工资表

| 字段 | 类型 | 说明 |
|------|------|------|
| id | int (PK, 自增) | 主键 |
| employee_id | text | 员工工号 |
| employee_name | text | 员工姓名 |
| month | text | 年份月份，格式 YYYYMM，如 "202401" |
| salary_amount | int | 该月工资金额 |

### 3.3 results — 计算结果表

| 字段 | 类型 | 说明 |
|------|------|------|
| id | int (PK, 自增) | 主键 |
| employee_name | text | 员工姓名 |
| avg_salary | float | 年度月平均工资 |
| contribution_base | float | 最终缴费基数 |
| company_fee | float | 公司缴纳金额 |

> **Supabase 配置**：不设置 RLS，不需要用户登录，公开访问。

## 4. 核心业务逻辑

```
Step 1: 从 salaries 表读取所有数据
Step 2: 按 employee_name 分组 → 计算每位员工的「年度月平均工资」
        avg_salary = SUM(salary_amount) / COUNT(records)
Step 3: 从 salaries 数据中提取年份 → 用该年份从 cities 表获取佛山的 base_min, base_max, rate
Step 4: 确定缴费基数 contribution_base
        - 若 avg_salary < base_min → contribution_base = base_min
        - 若 avg_salary > base_max → contribution_base = base_max
        - 否则 contribution_base = avg_salary
Step 5: 计算公司应缴纳金额
        company_fee = contribution_base × rate
Step 6: 将结果写入 results 表（先清空旧数据，再批量插入）
```

## 5. 前端页面结构

### 5.1 `/` — 主页（导航中枢）

- 两个并排卡片组件（简约风格，白色底，轻阴影）
- 卡片一：「数据上传」→ 点击跳转 `/upload`
- 卡片二：「结果查询」→ 点击跳转 `/results`

### 5.2 `/upload` — 数据上传与操作页

- **按钮一：「上传城市标准」** → 选择 Excel → 清空 cities 表 → 解析并插入
- **按钮二：「上传员工工资」** → 选择 Excel → 清空 salaries 表 → 解析并插入
- **按钮三：「执行计算并存储结果」** → 触发核心计算逻辑 → 清空 results → 写入新结果
- 每个操作完成后显示成功/失败提示

### 5.3 `/results` — 结果查询页

- 页面加载时自动从 results 表获取所有数据
- 使用 Tailwind CSS 表格展示
- 表头：员工姓名 | 月平均工资 | 缴费基数 | 公司缴纳金额

## 6. 项目目录结构 (Next.js App Router)

```
webDemo/
├── CLAUDE.md
├── package.json
├── next.config.js
├── tailwind.config.js
├── postcss.config.js
├── tsconfig.json
├── .env.local                    # Supabase 连接信息
├── src/
│   ├── app/
│   │   ├── layout.tsx            # 根布局
│   │   ├── page.tsx              # 主页
│   │   ├── upload/
│   │   │   └── page.tsx          # 上传页
│   │   └── results/
│   │       └── page.tsx          # 结果页
│   ├── lib/
│   │   ├── supabase.ts           # Supabase 客户端初始化
│   │   └── calculate.ts          # 核心计算逻辑函数
│   └── components/
│       └── NavCard.tsx            # 主页导航卡片组件
```

## 7. Excel 文件格式约定

### cities Excel 列名

| 列名 | 示例 |
|------|------|
| city_name | 佛山 |
| year | 2024 |
| base_min | 3350 |
| base_max | 20000 |
| rate | 0.15 |

### salaries Excel 列名

| 列名 | 示例 |
|------|------|
| employee_id | E001 |
| employee_name | 张三 |
| month | 202401 |
| salary_amount | 8000 |

## 8. 开发 Todo List

### 阶段一：环境搭建与基础配置

- [ ] 1.1 初始化 Next.js 项目 (TypeScript + Tailwind CSS)
- [ ] 1.2 安装依赖：@supabase/supabase-js、xlsx
- [ ] 1.3 创建 `.env.local`，配置 Supabase URL 和 Anon Key
- [ ] 1.4 创建 Supabase 项目，建表（cities、salaries、results）
- [ ] 1.5 编写 `src/lib/supabase.ts` — Supabase 客户端

### 阶段二：核心逻辑

- [ ] 2.1 编写 `src/lib/calculate.ts` — 核心计算函数
  - 从 salaries 读取全部数据
  - 按 employee_name 分组，计算 avg_salary
  - 从 salaries 数据提取年份，查询 cities 获取佛山标准
  - 比较 base_min / base_max，确定 contribution_base
  - 计算 company_fee
  - 清空 results → 批量插入

### 阶段三：前端页面开发

- [ ] 3.1 编写 `src/app/layout.tsx` — 根布局（全局样式、字体）
- [ ] 3.2 编写 `src/components/NavCard.tsx` — 导航卡片组件
- [ ] 3.3 编写 `src/app/page.tsx` — 主页（两张导航卡片）
- [ ] 3.4 编写 `src/app/upload/page.tsx` — 上传页
  - 上传城市标准按钮 + 文件选择 + Supabase 写入
  - 上传员工工资按钮 + 文件选择 + Supabase 写入
  - 执行计算按钮 + 调用计算逻辑
  - 操作反馈提示
- [ ] 3.5 编写 `src/app/results/page.tsx` — 结果展示页
  - 自动加载 results 数据
  - Tailwind 表格渲染

### 阶段四：联调测试与优化

- [ ] 4.1 准备测试用 Excel 数据文件（cities + salaries）
- [ ] 4.2 全流程联调：上传 → 计算 → 查询
- [ ] 4.3 边界情况验证（空数据、极端工资值）
- [ ] 4.4 UI 细节打磨与响应式适配
