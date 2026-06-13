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

  // 历史记录（取到当前步骤为止）
  const history = steps.slice(0, stepIdx + 1).map(s => s.vars).filter(Boolean);

  return (
    <div className="var-table-container">
      <div className="var-table-title">变量监视</div>
      {/* 当前变量值 */}
      <div className="var-current">
        {varNames.map(name => (
          <div key={name} className="var-item">
            <span className="var-name">{name}</span>
            <span className="var-eq">=</span>
            <span className="var-value">{vars[name] !== undefined ? String(vars[name]) : '-'}</span>
          </div>
        ))}
      </div>
      {/* 历史记录表格 */}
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
  // 大顶堆：从小到大排列，堆顶（最大）在右侧
  // 小顶堆：从大到小排列，堆顶（最小）在左侧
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
          <div
            key={i}
            className={`heap-node-wrapper`}
          >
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
      <div className="heap-array">
        [{sorted.join(', ')}]
      </div>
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

  useEffect(() => {
    initSteps();
  }, []);

  useEffect(() => {
    if (playing && steps.length > 0) {
      intervalRef.current = setInterval(() => {
        setStepIdx(prev => {
          if (prev >= steps.length - 1) {
            setPlaying(false);
            return prev;
          }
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
                    <div className="principle-step">
                      <span className="step-num">①</span>
                      <span>先把新数扔进红色盒子 b</span>
                    </div>
                    <div className="principle-step">
                      <span className="step-num">②</span>
                      <span>如果红色盒子超过 k 个了 → 把最大的那个搬到蓝色盒子 s</span>
                    </div>
                    <div className="principle-step">
                      <span className="step-num">③</span>
                      <span>红色盒子顶上就是答案！</span>
                    </div>
                    <div className="principle-step">
                      <span className="step-num">④</span>
                      <span>下次要找第 k+1 小 → 从蓝色盒子还回一个到红色盒子</span>
                    </div>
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
            <div className="pointer-info">
              di = {currentStep.di} &nbsp;|&nbsp; k = {currentStep.k}
            </div>
          </div>

          {/* 双堆可视化 */}
          <div className="heaps-row">
            <HeapVisual
              title="b（大顶堆）"
              data={currentStep.b}
              type="max"
              highlight={currentStep.currentElement}
              color="#e74c3c"
            />
            <div className="heap-arrow">
              <div className="arrow-label">平衡调整</div>
              <div className="arrow-symbol">⇌</div>
            </div>
            <HeapVisual
              title="s（小顶堆）"
              data={currentStep.s}
              type="min"
              highlight={currentStep.currentElement}
              color="#3498db"
            />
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
            <button onClick={() => setStepIdx(Math.max(0, stepIdx - 1))} disabled={stepIdx === 0}>
              ⏮ 上一步
            </button>
            <button onClick={() => setPlaying(!playing)}>
              {playing ? '⏸ 暂停' : '▶ 播放'}
            </button>
            <button onClick={() => setStepIdx(Math.min(steps.length - 1, stepIdx + 1))} disabled={stepIdx >= steps.length - 1}>
              下一步 ⏭
            </button>
            <button onClick={() => { setStepIdx(0); setPlaying(false); }}>
              ⏹ 重置
            </button>
            <div className="speed-control">
              <label>速度：</label>
              <input
                type="range"
                min="200"
                max="2000"
                step="100"
                value={speed}
                onChange={e => setSpeed(Number(e.target.value))}
              />
              <span>{speed}ms</span>
            </div>
            <div className="step-counter">
              步骤 {stepIdx + 1} / {steps.length}
            </div>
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
