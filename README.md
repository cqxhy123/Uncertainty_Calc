# 合成不确定度计算器

> 大物实验报告的深夜，室友还在一边按计算器一边背贝塞尔公式，你已经点完按钮准备睡觉了。😴

一个专治**大学物理实验数据处理**的小工具：A 类、B 类不确定度、单分量合成、多分量合成，全都给你算好。网页版**双击即用**，命令行版留给喜欢终端的朋友。

![Web](https://img.shields.io/badge/Web-HTML%20%2F%20JS-e34f26?logo=html5&logoColor=white)
![CLI](https://img.shields.io/badge/CLI-C%2B%2B11-00599c?logo=cplusplus&logoColor=white)
![Dependencies](https://img.shields.io/badge/dependencies-none-brightgreen)
![Offline](https://img.shields.io/badge/offline-ready-success)

---

## 📖 目录

- [✨ 这玩意儿能干啥](#features)
- [🚀 30 秒上手](#quickstart)
- [🧭 使用指南](#usage)
- [📝 输入格式](#input-format)
- [🧮 计算模型](#formulas)
- [🎹 键盘操作](#keyboard)
- [📁 项目结构](#structure)
- [🤔 常见问题](#faq)

---

<a id="features"></a>

## ✨ 这玩意儿能干啥

| | |
|---|---|
| 🔬 **四个面板各管一摊** | A 类、B 类、A+B 手动合成、多分量合成，互不打架 |
| 📦 **单文件零依赖** | 一个 `.html` 双击就开，不联网、不装环境、不注册账号 |
| 🪄 **一键回填** | 算完 A 类不用手抄，点一下直接飞进合成表格 |
| 🖱️ **拖拽排序** | 行随便拖；懒得拖就勾选点「上移 / 下移」，手机上也行 |
| 🕰️ **计算历史** | 自动留最近 50 次结果，能展开看完整推导，还能一键拉回来重算 |
| 🚦 **输入实时校验** | 边打边看，有效绿框、无效红框，还告诉你解析成了啥 |
| 🔢 **科学计数法** | `1e-3`、`1.23E-1` 随便写，纳米级数据也不怕写成一串 0 |
| 🛡️ **`x = 0` 保护** | 除不了的时候弹框问你，绝不偷偷塞个 0 让结果悄悄变小 |
| 📋 **一键复制** | 复制出来是制表符分隔，直接糊进 Excel / Word 表格 |
| ♿ **无障碍 & 响应式** | 全键盘可达、读屏友好、手机窄屏能看、晕动症友好 |

> 🔒 **数据不出门**：所有计算都在你自己浏览器里跑完，一个字节都不上传。

---

<a id="quickstart"></a>

## 🚀 30 秒上手

### 路线 A：网页版（强烈推荐，零门槛）

```bash
git clone https://github.com/cqxhy123/Uncertainty_Calc.git
cd Uncertainty_Calc
```

然后**双击 `Uncertainty_Calc.html`**，浏览器一开，开算。✅

Chrome / Edge / Firefox / Safari 都能跑，不需要服务器，不需要 `npm install` 转圈圈。

### 路线 B：命令行版（终端党 / 想读源码）

**要个 GCC 或 MinGW**（C++11 以上）：

```bash
g++ -std=c++11 -o uncertainty_calc "degree of uncertainty.cpp"
./uncertainty_calc
```

跑起来长这样：

```
请输入分物理量个数 n = 2

--- 第 1 个分量 ---
名称（必须输入，不可留空）：Q
测量值 x = 1.23e1
类型A不确定度 uA = 0.05
类型B不确定度 uB = 0.02
该分量合成不确定度需乘的系数（默认输入1 表示不乘） coeff = 1

--- 第 2 个分量 ---
...

请输入主物理量的测量值（f） = 123
```

> ⚠️ 源码用了 GCC 专有头文件 `<bits/stdc++.h>`。用 MSVC 的话得换成标准头文件，不然它不认识你。

---

<a id="usage"></a>

## 🧭 使用指南

### 1️⃣ A 类不确定度 —— 「我测了五次」

同一物理量重复测量的时候用这个。

| 填什么 | 说明 |
|---|---|
| 物理量名称 | 必填，结果里靠它认人 |
| 测量次数 `n` | 可选。填了会跟实际数值个数对一下，对不上会提醒你 |
| 各次测量值 | 必填，空格 / 逗号 / 分号 / 换行都能当分隔符 |

算完给你两张表：**测量值明细**（每次数值和它的偏差）和**汇总表**（均值、样本标准差 `s`、`u_A`）。底下还有个「填入合成表格」，点一下就去下一站了。

### 2️⃣ B 类不确定度 —— 「仪器铭牌上写着 ±0.1」

输入仪器不确定度 `Δ`，按**矩形分布**算。

### 3️⃣ 手动合成 —— 「uA 和 uB 我都有，别问哪来的」

`u_A`、`u_B` 直接怼进去合成。顺手填个测量值 `x` 的话，相对不确定度 `u/x` 也一起给你。

### 4️⃣ 多分量合成 —— 主战场

每行一个分量：

| 列 | 含义 |
|---|---|
| ⠿ | 拖拽手柄，按住可以调整顺序 |
| 选择 | 勾上就能批量删除 / 上移 / 下移 |
| 名称 | 必填 |
| 测量值 `x` | 该分量的测得值 |
| `u_A` / `u_B` | 该分量的 A / B 类不确定度 |
| 系数 `coeff` | 默认 `1`，对应幂函数 `f = ∏ x_i^c_i` 里这个物理量的**幂次** |

最后填上**主物理量 f**，点「计算合成不确定度」，`u_x`、`u_i/x_i`、总合成标准不确定度 `u_c` 和相对不确定度 `u_c/f` 就都出来了。

---

<a id="input-format"></a>

## 📝 输入格式

| 想写啥 | 这么写 |
|---|---|
| 普通小数 | `0.123`、`-4.5` |
| 科学计数法 | `1e-3`、`1.23E-1`、`2.5e+4` |
| 一串测量值 | `1.234 1.236 1.233` 或 `1.234,1.236,1.233` 或一行一个 |
| 系数不想乘 | 填 `1`，别留空（留空算无效哦） |

输入框失焦会显示解析结果给你核对；红框就是没解析成功，点计算时还会自动跳过去把你光标按住 👀

---

<a id="formulas"></a>

## 🧮 计算模型

### A 类不确定度

$$
\bar{x} = \frac{1}{n}\sum_{i=1}^{n} x_i
\qquad
s = \sqrt{\frac{\sum_{i=1}^{n}(x_i - \bar{x})^2}{n-1}}
\qquad
u_A = \frac{s}{\sqrt{n}}
$$

### B 类不确定度（矩形分布）

$$
u_B = \frac{\Delta}{\sqrt{3}}
$$

### 分量合成

$$
u = \sqrt{u_A^2 + u_B^2}
$$

### 多分量合成

$$
\frac{u_c}{f} = \sqrt{\sum_{i=1}^{n}\left(c_i \cdot \frac{u_i}{x_i}\right)^2}
\qquad\Longrightarrow\qquad
u_c = |f| \cdot \sqrt{\sum_{i=1}^{n}\left(c_i \cdot \frac{u_i}{x_i}\right)^2}
$$

其中 $u_i = \sqrt{u_{A,i}^2 + u_{B,i}^2}$，$c_i$ 是第 $i$ 个分量的系数。

这个式子对应 $f = \prod_i x_i^{c_i}$ 这种**乘积幂函数**，$c_i$ 就是 $x_i$ 头上的指数：

- $f = Q \cdot L / A$ → 三个分量的系数**都填 `1`**
- $f = L^2$ → `L` 的系数填 `2`
- $f = \dfrac{m}{\rho\, V}$ → `ρ`、`V` 系数填 `-1`，`m` 填 `1`（负号照填，程序算的是平方）

某个分量 $x_i = 0$ 时，$u_i/x_i$ 算不出来，程序会弹框请你手动填这一个值。

### 输出精度

统一科学计数法，保留 **13 位有效数字**（`toExponential(12)`）。

---

<a id="keyboard"></a>

## 🎹 键盘操作

| 按键 | 作用 |
|---|---|
| `Enter` | 在任意输入框里直接提交当前面板的计算 |
| `Tab` | 挨个走控件；弹框打开时焦点会被关在框里 |
| `Esc` | 关掉当前弹框（等于点了取消） |

---

<a id="structure"></a>

## 📁 项目结构

```
Uncertainty_Calc/
├── Uncertainty_Calc.html      # 网页版：单文件、零依赖、双击即用
├── degree of uncertainty.cpp  # 命令行版源码
├── README.md                  # 你正在看的这份
└── .gitignore
```

---

<a id="faq"></a>

## 🤔 常见问题

<details>
<summary><b>要联网吗？要装东西吗？</b></summary>

都不要。网页版就一个 HTML 文件，双击打开，断网也能算。数据全在你自己浏览器里，谁也不告诉 🔒
</details>

<details>
<summary><b>我想算扩展不确定度 U = k · u_c 怎么办？</b></summary>

把所有分量的系数**都填成 `k`**，算出来的 `u_c` 就是扩展不确定度；或者干脆对结果 `u_c` 手动乘个 `k`。
</details>

<details>
<summary><b>单位要不要统一？</b></summary>

**要，而且是必须的。** 程序不做任何单位换算。长度混着 m 和 cm、温度混着 ℃ 和 K，算出来的数字在数学上没毛病，在物理上纯属胡说八道。请统一量纲再算 🙏
</details>

<details>
<summary><b>某个测量值是 0，它不让我算？</b></summary>

`x = 0` 时 $u_i/x_i$ 没有定义，所以程序弹框请你手动填这个分量的相对不确定度。确实就是 0 的话，**显式输入 `0`**，留空是不放你过的。
</details>

<details>
<summary><b>命令行版报错找不到 bits/stdc++.h</b></summary>

这头文件是 GCC 家专有的。换 GCC / MinGW 编译，或者把它替换成对应的标准头文件：`<iostream>`、`<vector>`、`<string>`、`<cmath>`、`<sstream>`、`<iomanip>`、`<limits>` 之类。
</details>

<details>
<summary><b>小数位太多了，看得眼花</b></summary>

网页版改 `fmtSci12` 里的 `toExponential(12)`；命令行版改 `fmt_sci` 里的 `setprecision(12)`。改小一点就清爽了。
</details>

<details>
<summary><b>手机上能用吗？</b></summary>

能。布局是响应式的，窄屏下表格可以横向滑，按钮和输入框都够大拇指点，不会让你戳到怀疑人生。
</details>

<details>
<summary><b>我算出来的答案跟同学不一样，谁的错？</b></summary>

先查三件事：**单位统不统一**、**系数有没有漏填或填错正负**、**测量值是全部输进去了还是漏了一个**。这三样对上还不同，那就再对一遍数据本身。程序只负责算，不负责背锅 😌
</details>

---

<div align="center">

**作者：川崎小黄鸭**

如果这个工具帮你省下了一个通宵，欢迎点个 ⭐ 让更多人看到

</div>
