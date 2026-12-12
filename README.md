# 合成不确定度计算器

> 大物实验报告的深夜，室友还在一边按计算器一边背贝塞尔公式，你已经点完按钮准备睡觉了。😴

一个专治**大学物理实验数据处理**的小工具：A 类、B 类、单分量合成、**幂函数与通用公式多分量合成（自动偏导）**、**逐差法**、**一元线性回归与原生 SVG 拟合图**、**规范有效数字修约**与 **LaTeX / Markdown 导出**，全都给你算好。网页版依旧**单文件零依赖、双击即用**，命令行版兼容全平台标准 C++11。

![Web](https://img.shields.io/badge/Web-HTML%20%2F%20JS-e34f26?logo=html5&logoColor=white)
![CLI](https://img.shields.io/badge/CLI-C%2B%2B11-00599c?logo=cplusplus&logoColor=white)
![Dependencies](https://img.shields.io/badge/dependencies-none-brightgreen)
![Offline](https://img.shields.io/badge/offline-ready-success)
![License](https://img.shields.io/badge/license-MIT-blue)

---

## 📖 目录

- [✨ 核心功能](#features)
- [🚀 30 秒上手](#quickstart)
- [🧭 使用指南](#usage)
- [🧮 计算模型](#formulas)
- [🧪 运行自动化测试](#tests)
- [📁 项目结构](#structure)
- [🤔 常见问题](#faq)

---

<a id="features"></a>

## ✨ 核心功能

| | |
|---|---|
| 🔬 **一站式实验数据处理** | A 类（含 Grubbs / 3σ 坏值检测与 $t$ 因子）、B 类（多分布 + 常见仪器预设）、手动合成、多分量合成、**逐差法**、**一元线性回归（带 SVG 拟合图）** |
| 📐 **通用公式自动偏导** | 不仅支持幂函数 $\prod x_i^{c_i}$，还支持输入任意数学公式（如 `sin((A+dm)/2)/sin(A/2)`、`1/(1/u+1/v)`），自动算 $f$、偏导数 $\partial f/\partial x_i$ 和**方差贡献占比** |
| 🎯 **规范修约 & 扩展不确定度** | 一键输出报告规范表达式 $f = (\bar{f} \pm U)$（支持 1～2 位有效数字、只进不舍 / 四舍六入五成双、包含因子 $k$） |
| 🪄 **同名变量智能合并** | A 类算完均值和 $u_A$、B 类算完 $u_B$，点「填入/合并到合成表格」自动按同名变量合并，不再重复建行 |
| 📋 **多格式报告导出** | 支持复制 **TSV（Excel）**、**LaTeX 推导公式**、**Markdown 表格**，回归图支持直接下载 **SVG 矢量图** |
| 💾 **本地自动存档 + 深色模式** | 自动保存至 `localStorage` 防误刷新丢数据，支持 `.json` 存档导入导出，深夜赶报告自带护眼深色主题 |
| 📦 **单文件零依赖** | 一个 `Uncertainty_Calc.html` 双击就开，不联网、不装环境、数据不出浏览器 🔒 |

---

<a id="quickstart"></a>

## 🚀 30 秒上手

### 路线 A：网页版（强烈推荐，零门槛）

```bash
git clone https://github.com/cqxhy123/Uncertainty_Calc.git
cd Uncertainty_Calc
```

然后**双击 `Uncertainty_Calc.html`**，浏览器一开，开算。✅

Chrome / Edge / Firefox / Safari 都能跑，不需要服务器，不需要 `npm install`。

### 路线 B：命令行版（标准 C++11，兼容 GCC / Clang / MSVC）

```bash
g++ -std=c++11 -O2 -o uncertainty_calc "degree of uncertainty.cpp"
./uncertainty_calc
```

> 命令行版已全部改用标准 C++11 头文件，MSVC / Clang / GCC 均可直接编译。

---

<a id="usage"></a>

## 🧭 使用指南

1. **顶部全局设置条**：随时切换输出模式（报告修约 / 13 位高精度）、不确定度有效数字位数、修约规则（只进不舍 / 四舍六入五成双）以及包含因子 $k$。
2. **A 类不确定度**：支持 Grubbs（$\alpha=0.05$）和 $3\sigma$ 准则检测坏值，高亮异常点并可一键剔除重算；支持 $t_p(n-1)$ 修正因子。
3. **B 类不确定度**：内置米尺、游标卡尺、螺旋测微器、读数显微镜、天平、秒表、分光计等常见仪器 $\Delta_{\text{仪}}$ 预设，支持矩形（$\sqrt{3}$）、三角（$\sqrt{6}$）、正态（$3$）及自定义因子。
4. **多分量合成**：
   - **幂函数模式**：适用于 $f = \prod x_i^{c_i}$，内置 `x = 0` 保护弹窗。
   - **通用公式模式**：直接写公式（支持 `+ - * / ^ ( )`、`pi, e`、`sin, cos, tan, asin, acos, atan, sqrt, abs, ln, log10, exp`），点「提取变量到表格」自动生成行，计算时自动求 $f$ 与各分量偏导并展示不确定度贡献占比条。
   - 内置单摆、拉伸法杨氏模量、分光计折射率、薄透镜成像等经典实验模板。
5. **逐差法**：输入偶数个（$\ge 4$）有序数据，自动配对计算 $m$ 间隔均值与单间隔均值及其不确定度，可一键填入合成表格。
6. **一元线性回归**：每行一对 `x y`（可直接从 Excel 贴两列），计算斜率 $k$、截距 $b$、相关系数 $r$、$u_k$、$u_b$，并渲染可下载的原生 SVG 拟合图。

---

<a id="formulas"></a>

## 🧮 计算模型

- **A 类**：$\bar{x} = \frac{1}{n}\sum x_i$，$s = \sqrt{\frac{\sum (x_i - \bar{x})^2}{n-1}}$，$u_A = t_p \cdot \frac{s}{\sqrt{n}}$
- **B 类**：$u_B = \frac{\Delta}{C}$（矩形分布 $C = \sqrt{3}$，三角分布 $C = \sqrt{6}$，正态分布 $C = 3$）
- **单量合成**：$u_i = \sqrt{u_{A,i}^2 + u_{B,i}^2}$
- **多分量合成（幂函数）**：$u_c = |f| \sqrt{\sum \left(c_i \frac{u_i}{x_i}\right)^2}$，$U = k \cdot u_c$
- **多分量合成（通用公式 GUM 传播律）**：$u_c(f) = \sqrt{\sum \left(\frac{\partial f}{\partial x_i} u_i\right)^2}$，$U = k \cdot u_c$

---

<a id="tests"></a>

## 🧪 运行自动化测试

无需安装任何第三方依赖，使用 Node.js 18+ 内置测试运行器即可直接验证核心计算引擎：

```bash
node --test tests/engine.test.mjs
```

---

<a id="structure"></a>

## 📁 项目结构

```
Uncertainty_Calc/
├── Uncertainty_Calc.html      # 网页版：单文件、零依赖、双击即用
├── degree of uncertainty.cpp  # 命令行版源码（标准 C++11）
├── tests/
│   └── engine.test.mjs        # 核心计算引擎单元测试（零依赖）
├── LICENSE                    # MIT 开源协议
├── README.md                  # 项目说明文档
└── .gitignore
```

---

<a id="faq"></a>

## 🤔 常见问题

<details>
<summary><b>要联网吗？数据会上传吗？</b></summary>

完全不需要联网，数据全部在本地浏览器中计算并保存在本机 `localStorage`，不上传任何字节 🔒
</details>

<details>
<summary><b>通用公式模式里三角函数的角度用度还是弧度？</b></summary>

数学函数 `sin / cos / tan` 均采用**弧度制（rad）**，请先将角度换算为弧度（如 $60^\circ = \pi/3 \approx 1.0472\text{ rad}$）。
</details>

<details>
<summary><b>怎么算扩展不确定度 U = k · u_c？</b></summary>

在顶部「全局设置条」里直接把包含因子 `k` 选为 `2`、`3` 或自定义即可，无需手动乘系数。
</details>

---

<div align="center">

**作者：川崎小黄鸭**

如果这个工具帮你省下了一个通宵，欢迎点个 ⭐ 让更多人看到

</div>
