#include <iostream>
#include <queue>
#include <vector>
#include <algorithm>
using namespace std;
const int MAXN = 500000+10;
priority_queue<int,vector<int>,greater<int>> s; // 小顶堆：存放较大的那一半元素
priority_queue<int,vector<int>,less<int>> b;    // 大顶堆：存放较小的k个元素，堆顶即第k小
int a[MAXN];
int f[MAXN];
int main(){
    int m,n;
    cin>>m>>n;
    for(int i=0;i<m;i++){
        cin>>a[i];
    }
    for(int i=0;i<n;i++){
        cin>>f[i];
    }
    int di=0; // 已处理到数组的第几个元素
    int k=1;  // 当前查询第k小，每次输出后k++
    for(int i=0;i<n;i++){
        while(di<f[i]){ // 将前f[i]个元素依次加入堆中
            b.push(a[di]);
            while(b.size()>k){ // b中元素超过k个时，把最大的移到s，保持b中恰好k个
                s.push(b.top());
                b.pop();
            }
            di++;
        }
        cout<<b.top()<<endl; // b的堆顶就是前f[i]个元素中的第k小
        k++; // 下一次查询找第k+1小
        if(!s.empty()){ // k增加了1，需要从s中取回最小元素补充到b，使b有k+1个元素
            b.push(s.top());
            s.pop();
        }
    }
    return 0;
}
