# bryan-yuan.github.io — 个人主页 Personal Site

浅蓝色调 · 中英双语 · 带可对话终端的个人介绍页。

A light-blue, bilingual personal introduction site with an interactive dialog terminal.
Pure HTML/CSS/JS — no build step, hosted on GitHub Pages.

## 文件结构 Files

| 文件 | 说明 |
| --- | --- |
| `index.html` | 单页结构：hero / 关于 / 技能 / 项目 / 经历 / 终端对话 / 联系 |
| `style.css` | 三层设计令牌（primitive → semantic → component）、响应式、动效 |
| `script.js` | 终端对话引擎（逐字输出、双语命令）、气泡背景、滚动显现、导航 |
| `favicon.svg` | 站点图标 |
| `.nojekyll` | 关闭 Jekyll 处理，加快 Pages 部署 |

## 终端命令 Terminal commands

`help` · `about` · `skills` · `projects` · `contact` · `journey` · `whoami` · `lang zh|en` · `ls` · `cat <file>` · `date` · `echo` · `clear`，也支持直接中文/英文打招呼。输入 `sudo` 有彩蛋。

## 本地预览 Preview locally

```bash
python3 -m http.server 8080
# open http://localhost:8080
```

## 部署 Deploy

仓库 `Settings → Pages → Source: Deploy from a branch → main /(root)`。
