# 安装指南（Windows / Linux）

`dsh-model-crew` 是一个 DeepSeek Harness（DSH）插件，纯 JavaScript 实现，**无需构建步骤**（随源码分发 `lib/` 与 `client.js`）。Windows 与 Linux 的安装流程一致，差异仅在路径与终端命令。

- 宿主要求：DSH `>= 0.2.2-rc.3`
- 运行时：Node `>= 22`（DSH 桌面端自带运行时，无需单独安装）
- 许可证：MIT

> 开源仓库：https://github.com/zhangxin2025/dsh-model-crew 。插件尚未发布到 npm 前，请用「从 GitHub 安装」或「从本地目录安装」。

---

## 方式 A：图形界面安装（推荐，Windows / Linux 通用）

1. 打开 DSH 桌面端，在左侧边栏进入 **「插件 → 添加插件」**。
2. 在插件输入框中按来源填写：
   - **npm（发布后）**：`dsh-model-crew@0.3.0`（写明精确版本号）。
   - **GitHub**：`github:zhangxin2025/dsh-model-crew`（默认分支，无需 tag/commit）。
   - **本地目录（开发/未发布）**：选择本仓库所在文件夹（含 `package.json` 的目录）。
3. 安装完成后点击 **「立即启用」**；若宿主提示需要重启，重启桌面应用。
4. 刷新浏览器页面，左侧边栏出现 **「多模型协作 / Model Crew」** 面板即安装成功。

> 桌面端 pnpm 11 默认不自动安装发布未满 24 小时的 npm 版本：新版发布后 24 小时内，不带版本号或 `@latest` 可能装到上一个版本。**写明精确版本号**可立即安装该版本。GitHub 方式需要能访问 GitHub。

---

## 方式 B：命令行安装（CLI / Web profile）

先安装宿主（若尚未安装）：

```sh
npm install --global @deepseek-ai/dsh
dsh --version
```

安装插件（把 `web` 换成你实际使用的 profile 名）：

```sh
# 从 npm（发布后，写明版本）
dsh plugin --profile web add --save-exact dsh-model-crew@0.3.0

# 或从 GitHub 默认分支（开源后）
dsh plugin --profile web add github:zhangxin2025/dsh-model-crew
```

**安装后停止并重新启动该 profile 的 Harness 进程，再刷新浏览器。** 安装插件不会自动升级宿主。

---

## 方式 C：从源码安装（开发者，无需构建）

本插件是纯 JS，克隆后直接以「本地目录」方式安装，**不需要 `pnpm build`**。

### Windows（PowerShell）

```powershell
# 1. 克隆（需要已安装 git）
git clone https://github.com/zhangxin2025/dsh-model-crew.git D:\plugins\dsh-model-crew
cd D:\plugins\dsh-model-crew

# 2. 运行测试（使用 DSH 自带 Node；路径以实际安装为准）
& "$env:USERPROFILE\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\node\bin\node.exe" `
  --import ./tests/register-stubs.mjs --test tests/*.test.mjs

# 3. 在 DSH 图形界面「插件 → 添加插件 → 本地目录」选择 D:\plugins\dsh-model-crew
```

### Linux（bash）

```bash
# 1. 克隆
git clone https://github.com/zhangxin2025/dsh-model-crew.git ~/plugins/dsh-model-crew
cd ~/plugins/dsh-model-crew

# 2. 运行测试（Node >= 22）
node --import ./tests/register-stubs.mjs --test tests/*.test.mjs

# 3. 在 DSH 图形界面「插件 → 添加插件 → 本地目录」选择 ~/plugins/dsh-model-crew
#    或用 CLI（若该 profile 支持本地路径）：
#    dsh plugin --profile web add ~/plugins/dsh-model-crew
```

> 测试通过 `tests/register-stubs.mjs` 把 `@deepseek-ai/dsh-tools`、`@deepseek-ai/dsh-credentials` 映射到轻量桩件，因此**无需安装宿主依赖即可独立跑单元测试**（46 个）。真实运行插件时由 DSH 宿主提供这些服务。

---

## 启用与验证

- 侧边栏出现「多模型协作 / Model Crew」面板，含 **运行 / 指挥配置 / 模型 / 能力档案** 四个标签页。
- 会话中可用 8 个工具：`crew_profiles`、`crew_plan`、`crew_run`、`crew_config`、`crew_models`、`crew_status`、`crew_stop`、`crew_consult`。
- 在「模型」页添加一个模型路由（API 地址 + API Key + 模型列表），在「指挥配置」页指定总指挥与审查者，即可发起一次多模型协作。

## 更新与卸载

- **更新**：在「插件」页检查更新并选择目标版本；或重新执行方式 B 的命令（换成新版本号）。更新后重启对应 profile 并刷新浏览器。
- **卸载**：在「插件」页移除 `dsh-model-crew`。插件运行数据位于工作区 `.model-crew/`（计划/运行历史/指挥配置），卸载插件不会自动删除该目录，可手动清理。

## 常见问题

- **安装后看不到面板**：确认已「立即启用」，并按提示重启宿主、刷新浏览器。
- **提示缺少 peer 依赖**：本插件把宿主包声明为可选 peer，由 DSH 运行时提供；_linked_ 安装出现 peer 警告通常可忽略。
- **`Cannot find package @deepseek-ai/dsh-credentials`**：确保 `package.json` 的 `peerDependencies` 含该包（本仓库已包含），并以插件 bundle 方式安装而非普通 node 项目。
- **npm 装到旧版本**：发布未满 24 小时所致，写明精确版本号或追加 `--registry=https://registry.npmjs.org`。
