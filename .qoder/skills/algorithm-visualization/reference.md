# 完整代码示例（对顶堆可视化）

本文件提供对顶堆算法可视化的完整实现，作为创建新算法可视化的参考模板。

## 项目初始化

项目目录与 `.cpp` 文件同级，文件夹名为 `{cpp文件名}_demo`：

```bash
# 例如 code.cpp 在 /path/to/project/ 下，则项目创建在 /path/to/project/code_demo/
cd <cpp文件所在目录>
npm create vite@latest {cpp文件名}_demo -- --template react
cd {cpp文件名}_demo && npm install
```

## package.json

```json
{
  "name": "vis",
  "version": "1.0.0",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "@vitejs/plugin-react": "^6.0.2",
    "react": "^19.2.6",
    "react-dom": "^19.2.6",
    "vite": "^8.0.14"
  }
}
```

## vite.config.js

```js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
})
```

## main.jsx

```jsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './App.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
```

## App.jsx（完整实现）

```jsx
import { useState, useRef, useEffect } from 'react'

// 示例数据
const DEFAULT_ARRAY = [1, 5, 2, 6, 3, 7, 4];
const DEFAULT_QUERIES = [1, 2, 3, 4, 5, 6, 7];

// 源代码（带注释高亮标记）—— 与 code.cpp 完全同步
const CODE_LINES = [
  { code: '#include <iostream>', comment: '' },
  { code: '#include <queue>', comment: '' },
  { code: '#include <vector>', comment: '' },
  { code: '#include <algorithm>', comment: '' },
  { code: 'using namespace std;', comment: '' },
  { code: 'const int MAXN = 500000+10;', comment: '' },
  { code: 'priority_queue<int,vector<int>,greater<int>> s;', comment: '// 小顶堆：存放较大的那一半元素' },
  { code: 'priority_queue<int,vector<int>,less<int>> b;', comment: '// 大顶堆：存放较小的k个元素，堆顶即第k小' },
  { code: 'int a[MAXN];', comment: '' },
  { code: 'int f[MAXN];', comment: '' },
  { code: 'int main(){', comment: '' },
  { code: '    int m,n;', comment: '' },
  { code: '    cin>>m>>n;', comment: '' },
  { code: '    for(int i=0;i<m;i++){', comment: '' },
  { code: '        cin>>a[i];', comment: '' },
  { code: '    }', comment: '' },
  { code: '    for(int i=0;i<n;i++){', comment: '' },
  { code: '        cin>>f[i];', comment: '' },
  { code: '    }', comment: '' },
  { code: '    int di=0;', comment: '// 已处理到数组的第几个元素' },
  { code: '    int k=1;', comment: '// 当前查询第k小，每次输出后k++' },
  { code: '    for(int i=0;i<n;i++){', comment: '' },
  { code: '        while(di<f[i]){', comment: '// 将前f[i]个元素依次加入堆中' },
  { code: '            b.push(a[di]);', comment: '' },
  { code: '            while(b.size()>k){', comment: '// b中元素超过k个时，把最大的移到s，保持b中恰好k个' },
  { code: '                s.push(b.top());', comment: '' },
  { code: '                b.pop();', comment: '' },
  { code: '            }', comment: '' },
  { code: '            di++;', comment: '' },
  { code: '        }', comment: '' },
  { code: '        cout<<b.top()<<endl;', comment: '// b的堆顶就是前f[i]个元素中的第k小' },
  { code: '        k++;', comment: '// 下一次查询找第k+1小' },
  { code: '        if(!s.empty()){', comment: '// k增加了1，需要从s中取回最小元素补充到b，使b有k+1个元素' },
  { code: '            b.push(s.top());', comment: '' },
  { code: '            s.pop();', comment: '' },
  { code: '        }', comment: '' },
  { code: '    }', comment: '' },
  { code: '    return 0;', comment: '' },
  { code: '}', comment: '' },
];

// 生成变量快照
function makeVars(i, di, k, fi, arr, b, s) {
  return {
    i,
    di,
    k,
    'f[i]': fi,
    'a[di]': di < arr.length ? arr[di] : '-',
    'b.top()': b.length > 0 ? b[0] : '-',
    's.top()': s.length > 0 ? s[0] : '-',
    'b.size()': b.length,
    's.size()': s.length,
  };
}

// 模拟对顶堆算法，生成每一步的状态（逐行覆盖）
function generateSteps(arr, queries) {
  const steps = [];
  let b = []; // 大顶堆（存前k小）
  let s = []; // 小顶堆（存前k大）
  let di = 0;
  let k = 1;

  // 堆操作辅助函数
  const pushMaxHeap = (heap, val) => {
    heap.push(val);
    heap.sort((a, b) => b - a);
  };
  const pushMinHeap = (heap, val) => {
    heap.push(val);
    heap.sort((a, b) => a - b);
  };
  const popTop = (heap) => heap.shift();
  const peekTop = (heap) => heap[0];

  const snap = (i, fi) => makeVars(i, di, k, fi, arr, b, s);

  for (let i = 0; i < queries.length; i++) {
    const fi = queries[i];

    // === 第22行(index 21): for(int i=0;i<n;i++){ ===
    steps.push({
      phase: 'for-loop',
      description: `for循环: i=${i}, i<n=${queries.length}，进入第 ${i+1} 轮`,
      comment: '',
      liveComment: `// for: i=${i} < n=${queries.length}，进入第 ${i+1} 轮循环`,
      highlightLine: 21,
      b: [...b], s: [...s], di, k,
      output: null, currentElement: null,
      action: `for(i=${i}; i<${queries.length})`,
      vars: snap(i, fi),
    });

    // === 第23行(index 22): while(di<f[i]) 条件判断 ===
    steps.push({
      phase: 'while-check',
      description: `while条件: di=${di} < f[${i}]=${fi}? ${di < fi ? '是，进入循环' : '否，跳过'}`,
      comment: '// 将前f[i]个元素依次加入堆中',
      liveComment: `// while: di=${di} < f[${i}]=${fi}? ${di < fi ? '✓ 进入' : '✗ 跳过'}`,
      highlightLine: 22,
      b: [...b], s: [...s], di, k,
      output: null, currentElement: null,
      action: `while(${di}<${fi})`,
      vars: snap(i, fi),
    });

    while (di < fi) {
      // === 第24行(index 23): b.push(a[di]) ===
      const curVal = arr[di];
      pushMaxHeap(b, curVal);
      steps.push({
        phase: 'push-b',
        description: `b.push(a[${di}]) = b.push(${curVal})`,
        comment: '',
        liveComment: `// b.push(a[${di}]=${curVal})，此时 b.size()=${b.length}`,
        highlightLine: 23,
        b: [...b], s: [...s], di, k,
        output: null, currentElement: curVal,
        action: `b.push(${curVal})`,
        vars: snap(i, fi),
      });

      // === 第25行(index 24): while(b.size()>k) 条件判断 ===
      steps.push({
        phase: 'inner-while-check',
        description: `while条件: b.size()=${b.length} > k=${k}? ${b.length > k ? '是，进入' : '否，跳过'}`,
        comment: '// b中元素超过k个时，把最大的移到s，保持b中恰好k个',
        liveComment: `// while: b.size()=${b.length} > k=${k}? ${b.length > k ? '✓ 需要平衡' : '✗ 不需要'}`,
        highlightLine: 24,
        b: [...b], s: [...s], di, k,
        output: null, currentElement: null,
        action: `while(${b.length}>${k})`,
        vars: snap(i, fi),
      });

      // balance loop
      while (b.length > k) {
        const top = peekTop(b);

        // === 第26行(index 25): s.push(b.top()) ===
        pushMinHeap(s, top);
        steps.push({
          phase: 'balance-push',
          description: `s.push(b.top()) = s.push(${top})`,
          comment: '// b中元素超过k个时，把最大的移到s，保持b中恰好k个',
          liveComment: `// s.push(b.top()=${top})，b.size()=${b.length} > k=${k}，需要移走最大值`,
          highlightLine: 25,
          b: [...b], s: [...s], di, k,
          output: null, currentElement: top,
          action: `s.push(${top})`,
          vars: snap(i, fi),
        });

        // === 第27行(index 26): b.pop() ===
        popTop(b);
        steps.push({
          phase: 'balance-pop',
          description: `b.pop()，移除了 ${top}，b.size()=${b.length}`,
          comment: '',
          liveComment: `// b.pop() → b.size()=${b.length}，现在 b.size()${b.length > k ? '>' : b.length === k ? '==' : '<'}k=${k}`,
          highlightLine: 26,
          b: [...b], s: [...s], di, k,
          output: null, currentElement: top,
          action: `b.pop()`,
          vars: snap(i, fi),
        });

        // 如果还需要继续循环，再显示条件判断
        if (b.length > k) {
          steps.push({
            phase: 'inner-while-check',
            description: `while条件: b.size()=${b.length} > k=${k}? 是，继续`,
            comment: '// b中元素超过k个时，把最大的移到s，保持b中恰好k个',
            liveComment: `// while: b.size()=${b.length} > k=${k}? ✓ 继续平衡`,
            highlightLine: 24,
            b: [...b], s: [...s], di, k,
            output: null, currentElement: null,
            action: `while(${b.length}>${k})`,
            vars: snap(i, fi),
          });
        }
      }

      // === 第29行(index 28): di++ ===
      di++;
      steps.push({
        phase: 'di-inc',
        description: `di++，现在 di=${di}`,
        comment: '',
        liveComment: `// di++ → di=${di}`,
        highlightLine: 28,
        b: [...b], s: [...s], di, k,
        output: null, currentElement: null,
        action: `di++ → ${di}`,
        vars: snap(i, fi),
      });

      // === 第23行(index 22): while 条件再次判断 ===
      steps.push({
        phase: 'while-check',
        description: `while条件: di=${di} < f[${i}]=${fi}? ${di < fi ? '是，继续循环' : '否，退出循环'}`,
        comment: '// 将前f[i]个元素依次加入堆中',
        liveComment: `// while: di=${di} < f[${i}]=${fi}? ${di < fi ? '✓ 继续' : '✗ 退出'}`,
        highlightLine: 22,
        b: [...b], s: [...s], di, k,
        output: null, currentElement: null,
        action: `while(${di}<${fi})`,
        vars: snap(i, fi),
      });
    }

    // === 第31行(index 30): cout<<b.top()<<endl ===
    const ans = peekTop(b);
    steps.push({
      phase: 'output',
      description: `cout << b.top() = ${ans}`,
      comment: '// b的堆顶就是前f[i]个元素中的第k小',
      liveComment: `// 输出 b.top()=${ans}，即前 ${fi} 个元素中的第 ${k} 小`,
      highlightLine: 30,
      b: [...b], s: [...s], di, k,
      output: ans, currentElement: null,
      action: `cout << ${ans}`,
      vars: snap(i, fi),
    });

    // === 第32行(index 31): k++ ===
    k++;
    steps.push({
      phase: 'k-inc',
      description: `k++，现在 k=${k}`,
      comment: '// 下一次查询找第k+1小',
      liveComment: `// k++ → k=${k}，下次找第 ${k} 小`,
      highlightLine: 31,
      b: [...b], s: [...s], di, k,
      output: null, currentElement: null,
      action: `k++ → ${k}`,
      vars: snap(i, fi),
    });

    // === 第33行(index 32): if(!s.empty()) ===
    steps.push({
      phase: 'if-check',
      description: `if(!s.empty()): s.size()=${s.length}, ${s.length > 0 ? '非空，进入if' : '为空，跳过'}`,
      comment: '// k增加了1，需要从s中取回最小元素补充到b，使b有k+1个元素',
      liveComment: `// if(!s.empty()): s.size()=${s.length} → ${s.length > 0 ? '✓ 非空，往回推' : '✗ 为空，跳过'}`,
      highlightLine: 32,
      b: [...b], s: [...s], di, k,
      output: null, currentElement: null,
      action: `if(s.size()=${s.length} > 0)`,
      vars: snap(i, fi),
    });

    if (s.length > 0) {
      const sTop = peekTop(s);
      popTop(s);
      pushMaxHeap(b, sTop);

      // === 第34行(index 33): b.push(s.top()) ===
      steps.push({
        phase: 'refill-push',
        description: `b.push(s.top()) = b.push(${sTop})`,
        comment: '',
        liveComment: `// b.push(s.top()=${sTop})，补充到 b`,
        highlightLine: 33,
        b: [...b], s: [...s], di, k,
        output: null, currentElement: sTop,
        action: `b.push(${sTop})`,
        vars: snap(i, fi),
      });

      // === 第35行(index 34): s.pop() ===
      steps.push({
        phase: 'refill-pop',
        description: `s.pop()，s.size()=${s.length}`,
        comment: '',
        liveComment: `// s.pop()，s.size()=${s.length}`,
        highlightLine: 34,
        b: [...b], s: [...s], di, k,
        output: null, currentElement: sTop,
        action: `s.pop()`,
        vars: snap(i, fi),
      });
    }
  }

  return steps;
}

// 变量监视表格组件
function VarTable({ currentStep, steps, stepIdx }) {
  const vars = currentStep.vars || {};
  const varNames = ['i', 'di', 'k', 'f[i]', 'a[di]', 'b.top()', 's.top()', 'b.size()', 's.size()'];
  const history = steps.slice(0, stepIdx + 1).map(s => s.vars).filter(Boolean);

  return (
    <div className="var-table-container">
      <div className="var-table-title">变量监视</div>
      <div className="var-current">
        {varNames.map(name => (
          <div key={name} className="var-item">
            <span className="var-name">{name}</span>
            <span className="var-eq">=</span>
            <span className="var-value">{vars[name] !== undefined ? String(vars[name]) : '-'}</span>
          </div>
        ))}
      </div>
      <div className="var-history-title">历史记录</div>
      <div className="var-history-wrap">
        <table className="var-history-table">
          <thead>
            <tr>
              <th>#</th>
              {varNames.map(n => <th key={n}>{n}</th>)}
            </tr>
          </thead>
          <tbody>
            {history.map((row, idx) => (
              <tr key={idx} className={idx === history.length - 1 ? 'current-row' : ''}>
                <td>{idx + 1}</td>
                {varNames.map(n => <td key={n}>{row[n] !== undefined ? String(row[n]) : '-'}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// 堆可视化组件 — 对顶布局（大顶堆顶在右，小顶堆顶在左）
function HeapVisual({ title, data, type, highlight, color }) {
  const sorted = type === 'max'
    ? [...data].sort((a, b) => a - b)   // 升序，最大在右
    : [...data].sort((a, b) => b - a);  // 降序，最小在左
  const topIndex = type === 'max' ? sorted.length - 1 : 0;

  return (
    <div className={`heap-container ${type}`}>
      <div className="heap-title" style={{ color }}>
        {title}
        <span className="heap-type-badge">{type === 'max' ? '大顶堆 →' : '← 小顶堆'}</span>
      </div>
      <div className="heap-sorted">
        {sorted.map((val, i) => (
          <div key={i} className="heap-node-wrapper">
            {highlight === val && <span className="heap-arrow">▼</span>}
            <div
              className={`heap-node ${highlight === val ? 'highlight' : ''} ${i === topIndex ? 'top-node' : ''}`}
              style={{ borderColor: color }}
            >
              {val}
              {i === topIndex && <span className="top-label">堆顶</span>}
            </div>
          </div>
        ))}
        {data.length === 0 && <div className="heap-empty">空</div>}
      </div>
      <div className="heap-array">[{sorted.join(', ')}]</div>
    </div>
  );
}

// 代码面板组件
function CodePanel({ highlightLine }) {
  const codeRef = useRef(null);

  useEffect(() => {
    if (codeRef.current) {
      const highlighted = codeRef.current.querySelector('.line-highlight');
      if (highlighted) {
        const container = codeRef.current.querySelector('.code-content');
        if (container) {
          const containerRect = container.getBoundingClientRect();
          const highlightRect = highlighted.getBoundingClientRect();
          const offset = highlightRect.top - containerRect.top - container.clientHeight / 2 + highlighted.clientHeight / 2;
          container.scrollTop += offset;
        }
      }
    }
  }, [highlightLine]);

  return (
    <div className="code-panel" ref={codeRef}>
      <div className="code-panel-title">源代码 (code.cpp)</div>
      <div className="code-content">
        {CODE_LINES.map((line, i) => (
          <div
            key={i}
            className={`code-line ${highlightLine === i ? 'line-highlight' : ''}`}
          >
            <span className="line-number">{i + 1}</span>
            <span className="line-code">{line.code}</span>
            {line.comment && (
              <span className="line-comment">{line.comment}</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const [arrInput, setArrInput] = useState(DEFAULT_ARRAY.join(', '));
  const [queryInput, setQueryInput] = useState(DEFAULT_QUERIES.join(', '));
  const [steps, setSteps] = useState([]);
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1000);
  const [focusPanel, setFocusPanel] = useState(null); // null | 'code' | 'vars'
  const [showPrinciple, setShowPrinciple] = useState(true);
  const intervalRef = useRef(null);

  const initSteps = () => {
    const arr = arrInput.split(/[,，\s]+/).map(Number).filter(n => !isNaN(n));
    const queries = queryInput.split(/[,，\s]+/).map(Number).filter(n => !isNaN(n));
    if (arr.length === 0 || queries.length === 0) return;
    const s = generateSteps(arr, queries);
    setSteps(s);
    setStepIdx(0);
    setPlaying(false);
  };

  useEffect(() => { initSteps(); }, []);

  useEffect(() => {
    if (playing && steps.length > 0) {
      intervalRef.current = setInterval(() => {
        setStepIdx(prev => {
          if (prev >= steps.length - 1) { setPlaying(false); return prev; }
          return prev + 1;
        });
      }, speed);
    }
    return () => clearInterval(intervalRef.current);
  }, [playing, speed, steps.length]);

  const currentStep = steps[stepIdx] || {
    b: [], s: [], di: 0, k: 1, description: '点击"开始"生成步骤',
    comment: '', highlightLine: -1, output: null, action: '', phase: 'init',
    vars: { i: 0, di: 0, k: 1, 'f[i]': '-', 'a[di]': '-', 'b.top()': '-', 's.top()': '-', 'b.size()': 0, 's.size()': 0 },
  };

  const outputs = steps
    .slice(0, stepIdx + 1)
    .filter(s => s.output !== null)
    .map(s => s.output);

  return (
    <div className="app">
      <header className="app-header">
        <h1>对顶堆 可视化演示</h1>
        <p className="subtitle">双堆维护第 k 小 — 逐步动画演示</p>
      </header>

      <div className="input-section">
        <div className="input-group">
          <label>数组 a[]：</label>
          <input value={arrInput} onChange={e => setArrInput(e.target.value)} />
        </div>
        <div className="input-group">
          <label>询问 f[]（前f[i]个中第k小）：</label>
          <input value={queryInput} onChange={e => setQueryInput(e.target.value)} />
        </div>
        <button className="btn-generate" onClick={initSteps}>生成步骤</button>
      </div>

      <div className={`main-layout ${focusPanel ? 'focus-' + focusPanel : ''}`}>
        <div className="vis-section">
          {/* 老师讲解 - 算法原理 */}
          <div className="principle-box">
            <div className="principle-header" onClick={() => setShowPrinciple(!showPrinciple)}>
              <div className="principle-title-row">
                <span className="principle-icon">👨‍🏫</span>
                <h3>老师讲解</h3>
                <span className="principle-subtitle">— 用最简单的话帮你理解对顶堆</span>
              </div>
              <span className="principle-toggle">{showPrinciple ? '▲ 收起' : '▼ 展开'}</span>
            </div>
            {showPrinciple && (
              <div className="principle-content">
                <div className="principle-block">
                  <div className="principle-block-title">🎯 这道题在问什么？</div>
                  <p>给你一串数字，然后不断问你："前 N 个数里，第 K 小的是哪个？" 比如前 3 个数里第 1 小、前 5 个数里第 2 小……</p>
                </div>
                <div className="principle-block">
                  <div className="principle-block-title">💡 核心思路：用两个堆分工合作</div>
                  <div className="principle-analogy">
                    <p>想象你有<span className="highlight-word red-text">两个盒子</span>：</p>
                    <ul>
                      <li><span className="dot red"></span><strong>红色盒子 b（大顶堆）</strong>：装"小的那一半"，盒子顶上是<b>小半里最大的</b></li>
                      <li><span className="dot blue"></span><strong>蓝色盒子 s（小顶堆）</strong>：装"大的那一半"，盒子顶上是<b>大半里最小的</b></li>
                    </ul>
                    <p>红色盒子里始终只保留 <code>k</code> 个数，那盒子顶上那个就是<b>第 k 小</b>！</p>
                  </div>
                </div>
                <div className="principle-block">
                  <div className="principle-block-title">🔄 每次新来一个数怎么办？</div>
                  <div className="principle-steps">
                    <div className="principle-step"><span className="step-num">①</span><span>先把新数扔进红色盒子 b</span></div>
                    <div className="principle-step"><span className="step-num">②</span><span>如果红色盒子超过 k 个了 → 把最大的那个搬到蓝色盒子 s</span></div>
                    <div className="principle-step"><span className="step-num">③</span><span>红色盒子顶上就是答案！</span></div>
                    <div className="principle-step"><span className="step-num">④</span><span>下次要找第 k+1 小 → 从蓝色盒子还回一个到红色盒子</span></div>
                  </div>
                </div>
                <div className="principle-block">
                  <div className="principle-block-title">🤔 为什么要这样做？</div>
                  <p>如果每次都排序找第 k 小，太慢了（O(n log n)）。用对顶堆，每次只需要 O(log n) 就能维护，<b>总复杂度 O(n log n)</b>，但常数很小，实际跑得非常快！</p>
                </div>
                <div className="principle-block">
                  <div className="principle-block-title">📌 看动画时的要点</div>
                  <ul className="principle-tips">
                    <li><span className="dot red"></span>注意红色堆的<b>堆顶</b>——那就是当前答案</li>
                    <li><span className="dot blue"></span>蓝色堆是"备用仓库"，存着暂时用不到的较大值</li>
                    <li><span className="dot green"></span>绿色的 <code>di</code> 指针告诉你处理到数组的哪个位置了</li>
                  </ul>
                </div>
              </div>
            )}
          </div>

          {/* 原始数组 */}
          <div className="array-display">
            <div className="array-title">原始数组 a[]</div>
            <div className="array-cells">
              {arrInput.split(/[,，\s]+/).map(Number).filter(n => !isNaN(n)).map((v, i) => (
                <div
                  key={i}
                  className={`array-cell ${i < currentStep.di ? 'processed' : ''} ${currentStep.currentElement === v && i === currentStep.di - (currentStep.phase === 'push-b' ? 0 : 1) ? 'active' : ''}`}
                >
                  <div className="cell-index">{i}</div>
                  <div className="cell-value">{v}</div>
                </div>
              ))}
            </div>
            <div className="pointer-info">di = {currentStep.di} &nbsp;|&nbsp; k = {currentStep.k}</div>
          </div>

          {/* 双堆可视化 */}
          <div className="heaps-row">
            <HeapVisual title="b（大顶堆）" data={currentStep.b} type="max" highlight={currentStep.currentElement} color="#e74c3c" />
            <div className="heap-arrow">
              <div className="arrow-label">平衡调整</div>
              <div className="arrow-symbol">⇌</div>
            </div>
            <HeapVisual title="s（小顶堆）" data={currentStep.s} type="min" highlight={currentStep.currentElement} color="#3498db" />
          </div>

          {/* 当前注释说明（变量替换为实时值） */}
          {currentStep.comment && (
            <div className="live-comment-box">
              <div className="live-comment-text">{currentStep.liveComment || currentStep.comment}</div>
            </div>
          )}

          {/* 输出结果 */}
          <div className="output-section">
            <div className="output-title">输出结果</div>
            <div className="output-values">
              {outputs.length === 0 ? <span className="output-empty">暂无输出</span> : outputs.map((v, i) => (
                <span key={i} className="output-badge">第{i + 1}小 = {v}</span>
              ))}
            </div>
          </div>

          {/* 控制面板 */}
          <div className="controls">
            <button onClick={() => setStepIdx(Math.max(0, stepIdx - 1))} disabled={stepIdx === 0}>⏮ 上一步</button>
            <button onClick={() => setPlaying(!playing)}>{playing ? '⏸ 暂停' : '▶ 播放'}</button>
            <button onClick={() => setStepIdx(Math.min(steps.length - 1, stepIdx + 1))} disabled={stepIdx >= steps.length - 1}>下一步 ⏭</button>
            <button onClick={() => { setStepIdx(0); setPlaying(false); }}>⏹ 重置</button>
            <div className="speed-control">
              <label>速度：</label>
              <input type="range" min="200" max="2000" step="100" value={speed} onChange={e => setSpeed(Number(e.target.value))} />
              <span>{speed}ms</span>
            </div>
            <div className="step-counter">步骤 {stepIdx + 1} / {steps.length}</div>
          </div>
        </div>

        {/* 代码面板 + 变量监视 */}
        <div className="right-panel">
          <div className={`code-panel-wrap ${focusPanel === 'code' ? 'focused' : ''}`}>
            <button className="panel-toggle-btn" onClick={() => setFocusPanel(focusPanel === 'code' ? null : 'code')}>
              {focusPanel === 'code' ? '↖ 缩小' : '↗ 放大'}
            </button>
            <CodePanel highlightLine={currentStep.highlightLine} />
          </div>
          <div className={`var-panel-wrap ${focusPanel === 'vars' ? 'focused' : ''}`}>
            <button className="panel-toggle-btn" onClick={() => setFocusPanel(focusPanel === 'vars' ? null : 'vars')}>
              {focusPanel === 'vars' ? '↖ 缩小' : '↗ 放大'}
            </button>
            <VarTable currentStep={currentStep} steps={steps} stepIdx={stepIdx} />
          </div>
        </div>
      </div>
    </div>
  );
}
```

## App.css 关键样式

```css
* { margin: 0; padding: 0; box-sizing: border-box; }

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  background: #1a1a2e;
  color: #eee;
  min-height: 100vh;
}

.app { max-width: 1600px; margin: 0 auto; padding: 20px; }

.app-header { text-align: center; margin-bottom: 20px; }
.app-header h1 {
  font-size: 2rem;
  background: linear-gradient(135deg, #e74c3c, #3498db);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}
.subtitle { color: #888; margin-top: 5px; font-size: 0.95rem; }

/* 输入区 */
.input-section { display: flex; gap: 15px; align-items: center; flex-wrap: wrap; margin-bottom: 20px; padding: 15px; background: #16213e; border-radius: 10px; }
.input-group { display: flex; align-items: center; gap: 8px; }
.input-group label { font-size: 0.85rem; color: #aaa; white-space: nowrap; }
.input-group input { padding: 8px 12px; border: 1px solid #333; border-radius: 6px; background: #0f3460; color: #eee; font-size: 0.9rem; width: 200px; }
.btn-generate { padding: 8px 20px; border: none; border-radius: 6px; background: linear-gradient(135deg, #e74c3c, #c0392b); color: white; font-weight: bold; cursor: pointer; transition: transform 0.1s; }
.btn-generate:hover { transform: scale(1.05); }

/* 布局 */
.main-layout { display: grid; grid-template-columns: 1fr 420px; gap: 20px; transition: grid-template-columns 0.3s ease; }
.main-layout.focus-code { grid-template-columns: 280px 1fr; }
.main-layout.focus-vars { grid-template-columns: 280px 1fr; }
.main-layout.focus-code .vis-section,
.main-layout.focus-vars .vis-section { transform: scale(0.85); transform-origin: top left; opacity: 0.7; }

/* 右侧面板 */
.right-panel { display: flex; flex-direction: column; gap: 12px; height: 85vh; }
.code-panel-wrap, .var-panel-wrap { position: relative; display: flex; flex-direction: column; flex: 1; min-height: 0; transition: flex 0.3s ease; }
.code-panel-wrap.focused { flex: 4; }
.code-panel-wrap.focused ~ .var-panel-wrap { flex: 0.5; max-height: 120px; overflow: hidden; }
.var-panel-wrap.focused { flex: 4; }
.right-panel:has(.var-panel-wrap.focused) .code-panel-wrap { flex: 0.5; max-height: 120px; overflow: hidden; }
.panel-toggle-btn { position: absolute; top: 8px; right: 10px; z-index: 10; padding: 3px 10px; border: 1px solid #30363d; border-radius: 4px; background: #161b22; color: #8b949e; font-size: 0.7rem; cursor: pointer; transition: all 0.2s; }
.panel-toggle-btn:hover { background: #1a4a8a; color: #fff; border-color: #1a4a8a; }

/* 可视化区 */
.vis-section { display: flex; flex-direction: column; gap: 16px; }

/* 数组展示 */
.array-display { background: #16213e; border-radius: 10px; padding: 15px; }
.array-title { font-size: 0.85rem; color: #888; margin-bottom: 10px; }
.array-cells { display: flex; gap: 4px; flex-wrap: wrap; }
.array-cell { width: 45px; text-align: center; border: 2px solid #333; border-radius: 6px; padding: 4px; transition: all 0.3s; }
.array-cell.processed { border-color: #27ae60; background: rgba(39, 174, 96, 0.15); }
.array-cell.active { border-color: #f39c12; background: rgba(243, 156, 18, 0.25); transform: scale(1.1); }
.cell-index { font-size: 0.65rem; color: #666; }
.cell-value { font-size: 1rem; font-weight: bold; }
.pointer-info { margin-top: 8px; font-size: 0.8rem; color: #aaa; font-family: monospace; }

/* 堆可视化 */
.heaps-row { display: flex; gap: 15px; align-items: flex-start; }
.heap-container { flex: 1; background: #16213e; border-radius: 10px; padding: 15px; min-height: 180px; }
.heap-title { font-weight: bold; font-size: 1rem; margin-bottom: 10px; display: flex; align-items: center; gap: 8px; }
.heap-type-badge { font-size: 0.7rem; padding: 2px 8px; border-radius: 10px; background: rgba(255,255,255,0.1); color: #aaa; }
.heap-sorted { display: flex; flex-direction: row; flex-wrap: wrap; justify-content: center; gap: 8px; align-items: flex-end; min-height: 100px; }
.heap-node-wrapper { display: flex; flex-direction: column; align-items: center; gap: 2px; }
.heap-arrow { color: #f39c12; font-size: 0.9rem; animation: arrowBounce 0.8s ease-in-out infinite; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 20px 0; }
.arrow-label { font-size: 0.7rem; color: #666; }
.arrow-symbol { font-size: 1.5rem; color: #f39c12; }
@keyframes arrowBounce { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(3px); } }
.heap-node { width: 40px; height: 40px; border-radius: 50%; border: 2px solid; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 0.95rem; transition: all 0.3s; background: rgba(255,255,255,0.05); }
.heap-node.top-node { border-width: 3px; transform: scale(1.15); position: relative; }
.top-label { position: absolute; top: -18px; font-size: 0.6rem; color: #f39c12; font-weight: bold; }
.heap-node.highlight { transform: scale(1.2); box-shadow: 0 0 15px rgba(243, 156, 18, 0.6); background: rgba(243, 156, 18, 0.2); }
.heap-empty { color: #555; font-style: italic; padding: 20px; }
.heap-array { margin-top: 10px; font-size: 0.75rem; color: #666; font-family: monospace; text-align: center; }

/* 老师讲解 */
.principle-box { background: #16213e; border-radius: 10px; padding: 0; border-left: 4px solid #f39c12; overflow: hidden; }
.principle-header { display: flex; align-items: center; justify-content: space-between; padding: 14px 18px; cursor: pointer; transition: background 0.2s; user-select: none; }
.principle-header:hover { background: rgba(243, 156, 18, 0.08); }
.principle-title-row { display: flex; align-items: center; gap: 8px; }
.principle-icon { font-size: 1.3rem; }
.principle-title-row h3 { font-size: 1rem; color: #f39c12; margin: 0; }
.principle-subtitle { font-size: 0.8rem; color: #888; }
.principle-toggle { font-size: 0.75rem; color: #888; padding: 3px 10px; border-radius: 4px; background: rgba(255,255,255,0.05); }
.principle-content { padding: 0 18px 18px; display: flex; flex-direction: column; gap: 14px; }
.principle-block { background: rgba(255,255,255,0.03); border-radius: 8px; padding: 12px 14px; }
.principle-block p { font-size: 0.88rem; color: #ccc; line-height: 1.7; margin: 0; }
.principle-block code { background: rgba(243, 156, 18, 0.15); color: #f39c12; padding: 1px 5px; border-radius: 3px; font-family: 'JetBrains Mono', 'Fira Code', monospace; font-size: 0.82rem; }
.principle-block-title { font-size: 0.9rem; font-weight: bold; color: #eee; margin-bottom: 8px; }
.principle-analogy ul { list-style: none; padding: 0; margin: 8px 0; display: flex; flex-direction: column; gap: 6px; }
.principle-analogy li { display: flex; align-items: center; gap: 8px; font-size: 0.85rem; color: #ccc; line-height: 1.6; }
.principle-analogy p { margin: 6px 0; }
.highlight-word { font-weight: bold; }
.red-text { color: #e74c3c; }
.principle-steps { display: flex; flex-direction: column; gap: 8px; }
.principle-step { display: flex; align-items: center; gap: 10px; font-size: 0.85rem; color: #ccc; padding: 6px 0; }
.step-num { width: 24px; height: 24px; border-radius: 50%; background: linear-gradient(135deg, #f39c12, #e67e22); color: #fff; display: flex; align-items: center; justify-content: center; font-size: 0.75rem; font-weight: bold; flex-shrink: 0; }
.principle-tips { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 6px; }
.principle-tips li { display: flex; align-items: center; gap: 8px; font-size: 0.85rem; color: #ccc; line-height: 1.6; }
.principle-tips code { background: rgba(63, 185, 80, 0.15); color: #3fb950; padding: 1px 5px; border-radius: 3px; font-family: 'JetBrains Mono', 'Fira Code', monospace; font-size: 0.82rem; }
.dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
.dot.red { background: #e74c3c; }
.dot.blue { background: #3498db; }
.dot.green { background: #27ae60; }

/* 动态注释 */
.live-comment-box { background: #16213e; border-radius: 10px; padding: 14px 18px; border-left: 4px solid #3fb950; }
.live-comment-text { font-family: 'JetBrains Mono', 'Fira Code', monospace; font-size: 0.95rem; color: #3fb950; line-height: 1.6; white-space: pre-wrap; }

/* 输出结果 */
.output-section { background: #16213e; border-radius: 10px; padding: 15px; }
.output-title { font-size: 0.85rem; color: #888; margin-bottom: 8px; }
.output-values { display: flex; gap: 8px; flex-wrap: wrap; }
.output-badge { padding: 4px 12px; background: linear-gradient(135deg, #27ae60, #2ecc71); border-radius: 15px; font-size: 0.8rem; font-weight: bold; color: #fff; }
.output-empty { color: #555; font-style: italic; font-size: 0.85rem; }

/* 控制面板 */
.controls { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; padding: 12px; background: #16213e; border-radius: 10px; }
.controls button { padding: 8px 16px; border: none; border-radius: 6px; background: #0f3460; color: #eee; cursor: pointer; font-size: 0.85rem; transition: background 0.2s; }
.controls button:hover:not(:disabled) { background: #1a4a8a; }
.controls button:disabled { opacity: 0.4; cursor: not-allowed; }
.speed-control { display: flex; align-items: center; gap: 5px; margin-left: auto; font-size: 0.8rem; color: #888; }
.speed-control input[type="range"] { width: 80px; }
.step-counter { font-size: 0.8rem; color: #888; font-family: monospace; }

/* 代码面板 */
.code-panel { background: #0d1117; border-radius: 10px; border: 1px solid #30363d; overflow: hidden; flex: 1; min-height: 0; display: flex; flex-direction: column; }
.code-panel-title { padding: 10px 15px; background: #161b22; border-bottom: 1px solid #30363d; font-size: 0.85rem; color: #8b949e; font-weight: bold; }
.code-content { overflow-y: auto; padding: 10px 0; flex: 1; }
.code-line { display: flex; align-items: flex-start; padding: 2px 10px; font-family: 'JetBrains Mono', 'Fira Code', 'Menlo', monospace; font-size: 0.75rem; line-height: 1.6; transition: background 0.3s; }
.code-line.line-highlight { background: rgba(243, 156, 18, 0.15); border-left: 3px solid #f39c12; padding-left: 7px; }
.line-number { width: 25px; text-align: right; color: #484f58; margin-right: 12px; flex-shrink: 0; user-select: none; }
.line-code { color: #c9d1d9; white-space: pre; }
.line-comment { color: #3fb950; margin-left: 8px; white-space: nowrap; font-weight: bold; animation: commentGlow 2s ease-in-out infinite; }
@keyframes commentGlow { 0%, 100% { opacity: 1; } 50% { opacity: 0.7; text-shadow: 0 0 5px rgba(63, 185, 80, 0.5); } }

/* 变量监视 */
.var-table-container { background: #0d1117; border-radius: 10px; border: 1px solid #30363d; padding: 12px; overflow: hidden; display: flex; flex-direction: column; flex: 1; min-height: 0; }
.var-table-title { font-size: 0.85rem; color: #f39c12; font-weight: bold; margin-bottom: 8px; }
.var-current { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 10px; }
.var-item { display: flex; align-items: center; gap: 4px; background: #161b22; padding: 3px 8px; border-radius: 4px; font-size: 0.75rem; font-family: 'JetBrains Mono', 'Fira Code', monospace; }
.var-name { color: #79c0ff; }
.var-eq { color: #666; }
.var-value { color: #ffa657; font-weight: bold; }
.var-history-title { font-size: 0.75rem; color: #8b949e; margin-bottom: 6px; }
.var-history-wrap { overflow-y: auto; flex: 1; min-height: 0; }
.var-history-table { width: 100%; border-collapse: collapse; font-size: 0.7rem; font-family: 'JetBrains Mono', 'Fira Code', monospace; }
.var-history-table th { position: sticky; top: 0; background: #161b22; color: #8b949e; padding: 4px 5px; text-align: center; border-bottom: 1px solid #30363d; white-space: nowrap; }
.var-history-table td { padding: 3px 5px; text-align: center; color: #c9d1d9; border-bottom: 1px solid #21262d; }
.var-history-table tr.current-row { background: rgba(243, 156, 18, 0.15); }
.var-history-table tr.current-row td { color: #ffa657; font-weight: bold; }

/* 响应式 */
@media (max-width: 1200px) {
  .main-layout { grid-template-columns: 1fr; }
  .code-panel { max-height: 300px; }
  .right-panel { max-height: none; }
}
```

## 创建新算法可视化的检查清单

- [ ] 定义 CODE_LINES（完整源代码+注释，与 .cpp 完全一致）
- [ ] 设计 makeVars 函数（选择 5-10 个需要监视的变量）
- [ ] 实现 generateSteps（每行代码一个步骤，条件判断也单独成步）
- [ ] 创建数据结构可视化组件（根据算法特点定制）
- [ ] 实现 VarTable、CodePanel 组件
- [ ] 实现 App 主组件（输入、老师讲解、状态管理、控制面板）
- [ ] 编写暗色主题 CSS
- [ ] 测试运行 `npm run dev`
