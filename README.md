# Yandick 的个人主页

网站包含首页、Blog、Academic 和 Projects。日常内容都在 `content/`。

| 要改什么 | 打开这里 |
| --- | --- |
| 名字、简介、教育和实习经历、联系方式和研究方向 | [content/profile.json](content/profile.json) |
| 头像 | [content/avatar.png](content/avatar.png) |
| 论文 | [content/publications.json](content/publications.json) |
| 项目 | [content/projects.json](content/projects.json) |
| 博客文章和配图 | [content/blog/](content/blog/) |

论文填一次，首页和 Academic 都会更新。项目在 Projects 页面显示，缺少详细介绍时会用 `summary`。`zh` 和 `en` 对应中英文文字。

## 写博客

在 `content/blog/` 新建 `my-first-post.md`，文件名会成为网址的一部分。

```markdown
---
title: 我的第一篇文章
publishDate: 2026-12-08
---

在这里写正文。
```

保存后，文章会出现在 Blog，地址是 `/blog/my-first-post`。文章还可以按需添加这些字段。

- `description` 是列表里的简短说明。
- `category` 可以用 `research`、`tech`、`daily`、`journal`，也可以用像 `reading-notes` 这样的英文短名。分类由文章自动生成。
- `tags: [astro, notes]` 会在文章和列表卡片上显示标签。
- `draft: true` 让文章只在本地开发预览中出现。

文章有配图时，可以在 `content/blog/` 下建一个文件夹，把 `index.md` 和图片放在一起，再用 `![图片说明](./image.png)` 插入。已有的 `index.mdx` 也可以继续编辑。英文版可保存成 `my-first-post-en.md` 或同目录的 `index-en.md`，缺少翻译的页面会显示已有版本。

## 本地预览

```sh
pnpm install
pnpm dev
```

浏览器打开 `http://localhost:4321`。`pnpm build` 会检查并构建静态站点。推送到 `main` 后，已有的 GitHub Actions 会部署到 GitHub Pages。

网站基于 [Astro](https://astro.build/)，样式来自 [Axi Theme](https://github.com/Axi404/Axi-Theme)。
