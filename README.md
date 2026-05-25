# 弹球游戏

浏览器弹球打砖块游戏：用挡板弹球，击碎彩色砖块，通关 5 关。

## 本地运行

用浏览器直接打开 `index.html`，或在项目目录启动本地服务：

```powershell
cd C:\Users\ziwen\Projects\ball-game
python -m http.server 8080
```

然后访问 http://localhost:8080

## 发布到 Vercel（让别人用链接玩）

这种纯静态页面非常适合 [Vercel](https://vercel.com)。部署后会得到类似 `https://ball-game-xxx.vercel.app` 的地址。

### 方式一：网页上传（最简单，不用 Git）

1. 打开 https://vercel.com 并登录（可用 GitHub / 邮箱注册）
2. 点击 **Add New… → Project**
3. 若没有 Git 仓库，可把整个 `ball-game` 文件夹拖到页面，或先压缩成 zip 再上传
4. **Framework Preset** 选 **Other**（不要选 Next.js 等）
5. **Root Directory** 保持为项目根目录，**Build Command** 留空
6. 点击 **Deploy**

几分钟后会生成公网链接，发给朋友即可在浏览器里玩。

### 方式二：用 Vercel CLI

已安装 Node.js 时，在项目目录执行：

```powershell
cd C:\Users\ziwen\Projects\ball-game
npx vercel
```

按提示登录 Vercel 账号；首次会问项目名，直接回车即可。完成后终端会显示访问 URL。

### 方式三：连 GitHub（以后改代码自动更新）

1. 把项目推到 GitHub 仓库
2. 在 Vercel 里 **Import** 该仓库
3. 保持默认静态设置，Deploy

之后每次 `git push`，Vercel 会自动重新部署。

项目里已包含 `vercel.json`，用于标明这是静态站点、无需构建。

## 操作说明

- **移动挡板：** 鼠标，或 ← / →
- **发球：** 点击画面，或按空格
- **暂停：** 球在场上时按空格
- **语言：** 页面右上角「中文 / EN」切换；选择会保存在浏览器本地
