# Algorithm

算法学习与可视化项目，包含 C++ 算法实现和配套的 Web 可视化演示。
（欢迎大家通过 skill 生成同款动态演示）

## 项目结构

```
algorithm/
├── duidingdui/
│   ├── duidingdui.cpp              # C++ 对顶堆算法实现
│   └── duidingdui_demo/            # React 可视化演示
│       ├── src/
│       │   ├── App.jsx             # 主组件（动画引擎 + UI）
│       │   ├── App.css             # 样式
│       │   └── main.jsx            # 入口
│       ├── index.html
│       ├── package.json
│       └── vite.config.js
└── .qoder/skills/
    └── algorithm-visualization/    # 算法可视化工具（Qoder Skill）
```

## 对顶堆算法

利用**大顶堆**和**小顶堆**分工维护前 k 小元素，高效回答动态第 k 小查询。

- **大顶堆 b**：存放较小的 k 个元素，堆顶即为第 k 小
- **小顶堆 s**：存放较大的剩余元素，作为"备用仓库"
- **时间复杂度**：每次插入/查询 O(log n)

### C++ 编译运行

```bash
cd duidingdui
g++ -o duidingdui duidingdui.cpp
./duidingdui
```

输入格式：第一行 m n（数组长度和查询次数），第二行 m 个整数，第三行 n 个查询位置。

## 可视化演示

基于 React + Vite 的交互式可视化，功能包括：

- 逐步动画演示算法执行过程
- 双堆实时可视化（大顶堆 / 小顶堆）
- 源代码高亮联动（当前执行行自动滚动）
- 变量监视面板（实时追踪所有关键变量）
- 老师讲解模块（通俗解释算法原理）
- 播放控制（播放 / 暂停 / 单步 / 速度调节）

### 启动

```bash
cd duidingdui/duidingdui_demo
npm install
npm run dev
```

## License

ISC
