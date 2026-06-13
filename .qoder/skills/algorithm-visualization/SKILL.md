---
name: algorithm-visualization
description: 将任意 C++ 算法源代码自动转换为可视化演示项目。读取 C++ 代码后，自动分析算法逻辑、识别数据结构、提取关键变量，生成 React + Vite 可视化项目，包含逐步动画、代码高亮联动、变量监视、老师讲解等功能。当用户提供 C++ 代码并希望生成可视化演示时使用。
---

# C++ 源代码 → 可视化演示（自动理解 + 自动生成）

给定任意 C++ `.cpp` 文件，**自动理解**算法逻辑，生成 React + Vite 逐步可视化演示项目。

## 总流程

```
读取 .cpp → 自动理解算法 → 设计可视化方案 → 生成 React 项目 → 验证
```

---

## 第一步：自动理解 C++ 源代码（核心能力）

读取 `.cpp` 文件后，按以下 6 个维度自动提取信息。**不需要用户解释代码，agent 自己读懂**。

### 1.1 识别数据结构

扫描变量声明，建立 `C++ 类型 → JS 模拟` 映射表：

| C++ 声明 | 识别为 | JS 模拟 |
|---------|--------|--------|
| `priority_queue<T,vector<T>,greater<T>>` | 小顶堆 | `arr.push(x); arr.sort((a,b)=>a-b)` |
| `priority_queue<T,vector<T>,less<T>>` | 大顶堆 | `arr.push(x); arr.sort((a,b)=>b-a)` |
| `vector<T>` / `T a[N]` | 数组 | JS 数组 |
| `stack<T>` | 栈 | `arr.push(x)` / `arr.pop()` |
| `queue<T>` | 队列 | `arr.push(x)` / `arr.shift()` |
| `deque<T>` | 双端队列 | JS 数组 |
| `map<K,V>` / `unordered_map` | 映射 | JS Map 或对象 |
| `set<T>` / `multiset<T>` | 有序集合 | JS 排序数组 |
| `pair<T1,T2>` | 键值对 | JS 对象/数组 |
| 指针 / next[] / 邻接表 | 链表/图 | 对象引用 |

**堆的关键**：JS 中用排序数组模拟，`heap[0]` 始终是堆顶，`shift()` 取堆顶。

### 1.2 识别输入输出

- `cin>>` → 输入变量（数组？查询列表？单值？）
- `cout<<` → 输出内容和时机
- `#define` / `const` → 常量和约束
- `scanf` / `printf` → 同上

### 1.3 分析循环结构

对每个 `for` / `while` 标注语义：
- **外层循环**通常遍历查询/数据
- **内层循环**通常处理具体逻辑（维护数据结构、移动指针）
- **嵌套关系**决定步骤生成的层级

### 1.4 提取关键操作

列出所有写操作：push, pop, swap, 赋值, sort, 指针移动等。每个操作 = 一个可视化步骤。

### 1.5 选择监视变量（5-10 个）

优先级：
1. 循环索引 (i, j, k, di)
2. 指针位置 (left, right, mid, pos, head, tail)
3. 数据结构状态 (top(), size(), empty(), front())
4. 条件/结果变量 (ans, flag, cnt, min_val, max_val)
5. 辅助变量 (temp, swap 目标)

### 1.6 总结算法意图

自动回答（用于"老师讲解"区域）：
- 解决什么问题？（一句话）
- 核心思路？（为什么选这些数据结构）
- 时间复杂度？

---

## 第二步：C++ → JS 语义转换

```
C++ 操作                    JS 模拟
─────────────────────────────────────────
pq.push(x) (大顶堆)         heap.push(x); heap.sort((a,b)=>b-a)
pq.push(x) (小顶堆)         heap.push(x); heap.sort((a,b)=>a-b)
pq.top()                    heap[0]
pq.pop()                    heap.shift()
pq.size() / pq.empty()      heap.length / heap.length===0
swap(a, b)                  [a, b] = [b, a]
sort(arr, arr+n)            arr.sort((a,b)=>a-b)
reverse(arr, arr+n)         arr.reverse()
lower_bound / upper_bound   手写二分
cout << x << endl           steps.push({ output: x })
memset(dp, 0x3f, sizeof dp) dp.fill(Infinity)
```

---

## 第三步：设计步骤拆分（generateSteps）

### 黄金原则：每行 C++ 可执行代码 = 至少一个步骤（含条件判断）

| C++ 语句 | 步骤 | 内容 |
|---------|------|------|
| `for(init;cond;inc)` | 1步 | 显示循环变量和条件 |
| `while(cond)` | 1步 | 显示 ✓/✗，每次重判都生成 |
| `if(cond)` | 1步 | 显示 ✓/✗ 和决策 |
| `x = expr` | 1步 | 显示赋值结果 |
| `ds.push(val)` | 1步 | 操作后数据结构状态 |
| `ds.pop()` | 1步 | 操作后数据结构状态 |
| `cout << val` | 1步 | 标记 output |
| `i++` / `i--` | 1步 | 递增/递减后的值 |

### 步骤对象格式

```js
steps.push({
  phase: 'phase-name',                // 阶段标识
  description: '自然语言描述',          // 人可读
  liveComment: '// 带实时值的注释',     // 动态注释
  highlightLine: N,                    // CODE_LINES 索引(0-based)
  output: null | value,                // 输出值
  currentElement: null | value,        // 当前操作元素
  action: '简短操作',                  // 操作摘要
  vars: snap(...),                     // 变量快照
  // + 所有数据结构的 [...spread] 副本
});
```

### liveComment 规则

把 C++ 注释中的变量替换为运行时实际值，条件判断加 ✓/✗：
```js
// C++ 注释: // b中元素超过k个时，把最大的移到s
// liveComment: // while: b.size()=5 > k=3? ✓ 需要平衡
```

---

## 第四步：生成 React 项目

### 4.1 初始化

项目目录与 `.cpp` 文件同级，文件夹名为 `{cpp文件名}_demo`：

```bash
# 例如 code.cpp 在 /path/to/project/ 下，则项目创建在 /path/to/project/code_demo/
cd <cpp文件所在目录>
npm create vite@latest {cpp文件名}_demo -- --template react
cd {cpp文件名}_demo && npm install
```

### 4.2 App.jsx 结构（单文件，按顺序）

```
1. import { useState, useRef, useEffect }
2. DEFAULT 示例数据
3. CODE_LINES（C++ 逐行转 {code, comment} 数组，与 .cpp 完全一致）
4. makeVars() 变量快照
5. generateSteps() 步骤生成（核心）
6. VarTable 组件
7. 数据结构可视化组件（按算法定制）
8. CodePanel 组件（带自动滚动）
9. App 主组件（含老师讲解 + 控制面板）
```

### 4.3 老师讲解（必备，5 个 block）

用通俗比喻解释算法，像老师给学生讲课。5 个必备 block：
1. 🎯 这道题在问什么？
2. 💡 核心思路（用比喻）
3. 🔄 每次操作怎么做（带编号步骤 ①②③④）
4. 🤔 为什么要这样做（复杂度对比）
5. 📌 看动画时的要点

### 4.4 数据结构可视化

| 数据结构 | 可视化 | 要点 |
|---------|--------|------|
| 大顶堆 | 圆形节点横排，升序（堆顶在右） | 红色、堆顶标注、▼箭头 |
| 小顶堆 | 圆形节点横排，降序（堆顶在左） | 蓝色、堆顶标注 |
| 数组 | 方格序列（索引上/值下） | 绿=已处理、橙=当前、灰=未处理 |
| 栈 | 垂直堆叠 | 栈顶标注 |
| 队列 | 水平排列 | 队头队尾标注 |
| 树 | SVG 连线 | 节点+线段 |
| 多结构并排 | 中间 ⇌ 箭头 | 标注数据流动 |

### 4.5 布局

```
┌──────────────────────────────────────┐
│  标题（渐变色）+ 副标题               │
├──────────────────────────────────────┤
│  输入区（输入框 + 生成步骤按钮）       │
├─────────────────┬────────────────────┤
│  左：可视化区    │  右：面板           │
│  - 老师讲解      │  - 代码面板 [放大]  │
│  - 原始数据      │  - 变量监视 [放大]  │
│  - 数据结构可视化│                    │
│  - 动态注释      │                    │
│  - 输出结果      │                    │
│  - 控制面板      │                    │
└─────────────────┴────────────────────┘
```

### 4.6 控制面板

上一步/下一步(disabled) + 播放/暂停(setInterval) + 重置 + 速度(200-2000ms) + 步骤计数

### 4.7 面板放大交互

`focusPanel`: `null | 'code' | 'vars'`
- 放大：左侧 scale(0.85) opacity(0.7)
- 右侧 flex: focused=4, 其他=0.5 + max-height:120px

### 4.8 CodePanel 自动滚动

`useEffect` 中将 `.line-highlight` 滚动到 `.code-content` 视口中间。

---

## 第五步：CSS 暗色主题

| 用途 | 颜色 |
|------|------|
| 主背景 | `#1a1a2e` |
| 卡片 | `#16213e` |
| 代码面板 | `#0d1117` |
| 红/蓝/绿/橙 | `#e74c3c` / `#3498db` / `#27ae60` / `#f39c12` |
| 主/次文字 | `#eee` / `#888` |

关键样式：卡片 `border-radius:10px`、高亮行 `rgba(243,156,18,0.15)` + `#f39c12` 左边框、动态注释 `#3fb950` + glow 动画、标题渐变色、代码字体 `'JetBrains Mono', monospace`。

完整 CSS 见 [reference.md](reference.md)。

---

## 检查清单

- [ ] CODE_LINES 与 .cpp 完全一致
- [ ] generateSteps 每行代码至少一个步骤（含条件判断）
- [ ] makeVars 包含 5-10 个关键变量
- [ ] 数据结构可视化正确
- [ ] 老师讲解通俗易懂
- [ ] 控制面板功能正常
- [ ] 面板放大/缩小正常
- [ ] 代码面板自动滚动
- [ ] 暗色主题一致
- [ ] `npm run dev` 可运行

## 完整示例

对顶堆算法完整实现见 [reference.md](reference.md)。
