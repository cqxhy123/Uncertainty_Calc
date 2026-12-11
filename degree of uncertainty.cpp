// 计算不确定度（类型A、类型B），按要求：
// 最终总相对不确定度 uc/|f| = sqrt( sum( (c_i * u_i / x_i)^2 ) )
// 标准 C++11 头文件，兼容 GCC / Clang / MSVC
#include <cctype>
#include <cmath>
#include <iomanip>
#include <iostream>
#include <limits>
#include <sstream>
#include <stdexcept>
#include <string>
#include <vector>

using namespace std;

// 读取并解析为 long double，支持科学计数法（1e-3 等）
long double read_ld(const string &prompt, bool non_negative = false) {
    string s;
    cout << prompt;
    while (true) {
        if (!(cin >> s)) {
            cin.clear();
            cin.ignore(numeric_limits<streamsize>::max(), '\n');
            cout << "输入无效，请重新输入：";
            continue;
        }
        try {
            size_t idx = 0;
            long double v = stold(s, &idx);
            if (idx != s.size() || !isfinite(v)) {
                throw invalid_argument("invalid number");
            }
            if (non_negative && v < 0.0L) {
                cout << "该数值不能为负，请重新输入：";
                continue;
            }
            return v;
        } catch (...) {
            cout << "输入无效，请使用数字或科学计数法（例如 1e-3），重新输入：";
        }
    }
}

// 读取正整数
int read_pos_int(const string &prompt) {
    string s;
    cout << prompt;
    while (true) {
        if (!(cin >> s)) {
            cin.clear();
            cin.ignore(numeric_limits<streamsize>::max(), '\n');
            cout << "输入无效，请输入正整数：";
            continue;
        }
        try {
            size_t idx = 0;
            long long v = stoll(s, &idx);
            if (idx != s.size() || v <= 0 || v > 100000) {
                throw invalid_argument("out of range");
            }
            return static_cast<int>(v);
        } catch (...) {
            cout << "输入无效，请输入正整数（>= 1）：";
        }
    }
}

// 科学计数法格式化，12 位小数（13 位有效数字）
string fmt_sci(long double v) {
    ostringstream oss;
    oss << scientific << setprecision(12) << v;
    return oss.str();
}

int main() {
    cout << "作者：川崎小黄鸭\n"
         << "说明：本程序用于计算多分量合成不确定度（幂函数模型 f = prod(x_i^c_i)），\n"
         << "      合成规则：uc/|f| = sqrt( sum( (c_i * u_i / x_i)^2 ) )，支持包含因子 k。\n";

    int n = read_pos_int("请输入分物理量个数 n (>= 1) = ");
    cin.ignore(numeric_limits<streamsize>::max(), '\n');

    vector<string> name(n);
    vector<long double> xi(n), uA(n), uB(n), ui(n), urel_raw(n), urel_weighted(n), coeff(n);

    auto is_blank = [](const string &s) -> bool {
        for (char c : s) {
            if (!isspace(static_cast<unsigned char>(c))) return false;
        }
        return true;
    };

    for (int i = 0; i < n; i++) {
        cout << "\n--- 第 " << (i + 1) << " 个分量 ---\n";
        string tmp;
        while (true) {
            cout << "名称（必须输入，不可留空）：";
            if (!getline(cin, tmp)) return 1;
            if (tmp.empty() || is_blank(tmp)) {
                cout << "名称不能为空或全为空格，请重新输入。\n";
                continue;
            }
            break;
        }
        name[i] = tmp;

        xi[i] = read_ld("测量值 x = ");
        uA[i] = read_ld("类型A不确定度 uA (>= 0) = ", true);
        uB[i] = read_ld("类型B不确定度 uB (>= 0) = ", true);
        coeff[i] = read_ld("该分量幂次系数（默认输入 1） coeff = ");

        // 分量自身合成不确定度（恒非负）
        ui[i] = sqrt(uA[i] * uA[i] + uB[i] * uB[i]);

        if (fabsl(xi[i]) > 0.0L) {
            urel_raw[i] = ui[i] / fabsl(xi[i]);
        } else {
            cout << "注意：x = 0，无法自动计算 u_i/|x_i|。请手动输入该分量的相对不确定度 u_i/|x_i| (>= 0)：";
            urel_raw[i] = read_ld("", true);
        }
        urel_weighted[i] = fabsl(coeff[i]) * urel_raw[i];
        cin.ignore(numeric_limits<streamsize>::max(), '\n');
    }

    long double mainVal = read_ld("\n请输入主物理量的测量值（f） = ");
    long double kFactor = read_ld("请输入包含因子 k（标准不确定度输入 1，扩展常用 2） = ", true);
    if (kFactor <= 0.0L) {
        cout << "包含因子须大于 0，已自动重置为 1。\n";
        kFactor = 1.0L;
    }

    long double rel2 = 0.0L;
    for (int i = 0; i < n; i++) rel2 += urel_weighted[i] * urel_weighted[i];
    long double rel_total = sqrt(rel2);
    long double uc = fabsl(mainVal) * rel_total;
    long double U = kFactor * uc;

    cout << "\n--- 计算结果 ---\n";
    cout << left << setw(12) << "名称"
         << setw(22) << "x"
         << setw(22) << "u_i"
         << setw(10) << "coeff"
         << setw(22) << "u_i/|x_i|"
         << setw(22) << "|c_i|*u_i/|x_i|"
         << setw(10) << "占比(%)" << '\n';

    for (int i = 0; i < n; i++) {
        long double pct = (rel2 > 0.0L) ? (urel_weighted[i] * urel_weighted[i] / rel2) * 100.0L : 0.0L;
        ostringstream pctOss;
        pctOss << fixed << setprecision(1) << pct << "%";
        cout << left << setw(12) << name[i]
             << setw(22) << fmt_sci(xi[i])
             << setw(22) << fmt_sci(ui[i])
             << setw(10) << coeff[i]
             << setw(22) << fmt_sci(urel_raw[i])
             << setw(22) << fmt_sci(urel_weighted[i])
             << setw(10) << pctOss.str() << '\n';
    }

    cout << "\n主物理量 f = " << fmt_sci(mainVal) << "\n";
    cout << "合成标准不确定度 uc = " << fmt_sci(uc) << "\n";
    if (fabsl(kFactor - 1.0L) > 1e-12L) {
        cout << "扩展不确定度 U (k=" << kFactor << ") = " << fmt_sci(U) << "\n";
    }
    if (fabsl(mainVal) > 0.0L) {
        cout << "相对不确定度 U/|f| = " << fmt_sci(U / fabsl(mainVal))
             << "  (" << fixed << setprecision(2) << (U / fabsl(mainVal) * 100.0L) << "%)\n";
    } else {
        cout << "相对不确定度 U/|f| = N/A (f = 0)\n";
    }

    return 0;
}
