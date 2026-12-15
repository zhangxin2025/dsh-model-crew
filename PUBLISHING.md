# 开源发布指南（GitHub + DSH + npm）

本插件已具备开源所需的全部文件：`LICENSE`（MIT）、`README.md` / `README_ZH.md`、`INSTALL.md`、`CONTRIBUTING.md`、`CHANGELOG.md`、`.gitignore`、`.github/workflows/ci.yml`。下面是把仓库发布到 GitHub、让 DSH 可安装、以及发布到 npm 的步骤。

> 本环境未安装 `git` / `npm`，以下命令需在你本机装有 git / npm / Node>=22 的终端执行。

## 1. 初始化并推送到 GitHub

```sh
cd dsh-model-crew
git init
git add .
git commit -m "feat: dsh-model-crew v0.3.0 — multi-model orchestration with commander, review, consult"
git branch -M main
# 先在 GitHub 网页创建空仓库 zhangxin2025/dsh-model-crew（不要勾选自动生成 README）
git remote add origin https://github.com/zhangxin2025/dsh-model-crew.git
git push -u origin main
```

推送后 GitHub Actions（`.github/workflows/ci.yml`）会在 Ubuntu + Windows、Node 22 上自动跑 46 个单元测试。

建议在 `package.json` 补充仓库元数据（发布前）：

```json
"repository": { "type": "git", "url": "git+https://github.com/zhangxin2025/dsh-model-crew.git" },
"bugs": { "url": "https://github.com/zhangxin2025/dsh-model-crew/issues" },
"homepage": "https://github.com/zhangxin2025/dsh-model-crew#readme"
```

## 2. 让 DSH 用户可安装

推送到 GitHub 后，用户即可在 DSH「插件 → 添加插件」中输入：

```
github:zhangxin2025/dsh-model-crew
```

或 CLI：

```sh
dsh plugin --profile web add github:zhangxin2025/dsh-model-crew
```

因为本插件是纯 JS、随源码分发 `lib/` 与 `client.js`，**安装时无需构建脚本或 `prepare`**。详见 [INSTALL.md](./INSTALL.md)。

## 3. 发布到 npm（可选，便于版本管理）

```sh
npm login
# 发布前确认 package.json 的 name/version/files 正确；files 已限定只发布运行时与文档
npm publish --access public
```

发布后用户可输入 `dsh-model-crew@0.3.0` 安装。注意桌面端 pnpm 11 的「发布未满 24 小时」规则：提醒用户写明精确版本号。

> 若希望使用带 scope 的包名（如 `@zhangxin2025/dsh-model-crew`），先改 `package.json` 的 `name`，再 `npm publish --access public`；同步更新 README/INSTALL 中的包名。

## 4. 版本与变更

- 遵循语义化版本；每次发布在 `CHANGELOG.md` 记录变更并打 git tag：

```sh
git tag v0.3.0
git push origin v0.3.0
```

## 5. 开源前检查清单

- [ ] `LICENSE` 版权署名按需调整（当前为 `dsh-model-crew contributors`）。
- [x] 已替换所有 `<your-name>` 占位符为 https://github.com/zhangxin2025/dsh-model-crew 。
- [ ] 确认无 API Key/凭据进入仓库（`.gitignore` 已忽略 `.model-crew/`、`node_modules/`、日志）。
- [ ] 本地跑通 `node --import ./tests/register-stubs.mjs --test tests/*.test.mjs`（46 通过）。
- [ ] `docs/verification.md` 如实标注「渲染 UI 未经浏览器目检」等限制。
