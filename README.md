# 个人训练记录 · 私人安卓训练和饮食日志

[安装 0.10.1](https://github.com/hongyuchen982-cpu/personal-training-log/releases/download/v0.10.1/Daybook-0.10.1.apk) · [使用和备份](release/安装与备份.md) · [新版测试与限制](release/0.10/版本记录.md) · [16 张训练表与出处](release/运动员训练表与出处.md) · [进度](进度.md) · [原计划](项目总计划.md)

## 试用

安卓用户登录有权限的 GitHub 账号，进入 [Releases](https://github.com/hongyuchen982-cpu/personal-training-log/releases/latest) 下载 APK。升级前建议先在「回顾 → 设置与备份」中导出本机记录。

电脑用户先下载并解压源码或克隆仓库，在 Edge 或 Chrome 中打开 `web/index.html`。训练、饮食和照片保存在各自设备中。仓库只包含应用资源和演示截图。

## 在 Windows 电脑上试用

在文件资源管理器打开项目根目录，双击以下任一启动文件。保留文件在原目录内。

- [电脑快速试用.cmd](电脑快速试用.cmd) 使用 Edge 或 Chrome 打开本地页面。也可以直接打开 [web/index.html](web/index.html)。适合试选动作、逐组记录、记餐和切换外观。测试记录只留在当前浏览器，清理浏览器数据可能丢失记录。
- [安卓模拟器试用.cmd](安卓模拟器试用.cmd) 需要本机已配置 DB35 安卓测试设备，并将安装包下载到 `release` 目录。脚本会打开该设备，启动其中的「个人训练记录」。若模拟器中缺少当前版本，会尝试用 release 中的 APK 安装或覆盖升级。适合试系统返回键、相册和 ZIP 备份。启动时等手机窗口出现，结束时关闭模拟器窗口。可能会看到之前用于恢复演练的示例训练。

两个入口和个人手机的数据各自独立。浏览器记录不会同步到安卓。请用示例数据测试。

## 0.10.1 日程与选动作

[安卓休息日](release/0.10/r10.png) · [加入日期后的 CB 胸训](release/0.10/verify10.png) · [点开卧推](release/0.10/weights10.png) · [按器械选动作](release/0.10/gear.png)

## 0.9.0 历史外观对照

模拟器中同一次训练切换三种外观。餐食照片来自虚拟相机，数据用于测试，正式打开应用时无示例数据。点击「回顾 → 设置与备份」可切换。

| A 力量日志 · 默认 | B 训练现场 | C 日常平衡 |
|---|---|---|
| ![A](release/screens/theme-a.png) | ![B](release/screens/theme-b.png) | ![C](release/screens/theme-c.png) |

[训练执行](release/screens/work-final.png) · [真人示范与收藏](release/screens/detail-favorite.png) · [餐食](release/screens/last-meal.png) · [设置](release/screens/open-settings-phone.png) · [原型三版对照](design/index.html)

## 内容核对

- 动作图片来自 [Free Exercise DB](https://github.com/yuhonas/free-exercise-db)，对应[动作索引](sources/exercises.json)与[许可文件](web/assets/exercise-license.txt)。界面配图和竞品参考见[设计说明](design/README.md)。
- 21 项营养参考选自 [USDA FoodData Central 的 SR Legacy 数据集](https://fdc.nal.usda.gov/download-datasets/)，[本地表](web/nutrients.js)保留 FDC 编号与每 100 g 可食部分数值。预填克数可改。鸡蛋按每个 50 g、香蕉按每根 118 g、面包按每片 32 g 起填，包装标示或实测份量优先。
- [五位运动员公开资料和覆盖范围](design/sources.md)分别提供训练和饮食链接。没有导入真实档案，也没有将示例重量设成个人目标。

## 本机开发

`web` 是打包的界面与业务逻辑。`src` 提供本地 WebView、相机、选图、原子保存和 ZIP 导入导出。`design` 为独立对照稿，里面的示例数据不进 APK。`.gdignore` 用于隔离同目录中的游戏项目。

以下命令假设项目根目录名为 `Daybook`，从其上一级目录运行。浏览器测试依赖 Python、Playwright 及 Chromium。构建用 PowerShell 7、JDK 17、Android Platform 35 和 Build Tools 35。默认 SDK 目录是 `%LOCALAPPDATA%\DaybookBuild`，可传 `-Sdk` 指定。先构建到 staging，复测后再替换 release。

```powershell
python Daybook/design/check.py
python Daybook/tests/flows.py
python Daybook/tests/dates.py
python Daybook/tests/export_tables.py
pwsh -NoProfile -File Daybook/build.ps1 -Output staging
python Daybook/tests/package_check.py staging
```

同签名更新依赖当前 Windows 用户下 `%LOCALAPPDATA%\DaybookSigning` 的私钥与 DPAPI 保护的密码。请保留当前用户环境和签名目录，不要把密钥放进安装包、日志备份或版本库。独立异机密钥恢复尚未演练。若换机重建生成了新密钥，无法直接覆盖旧签名；重装旧系统前应另行安排安全的密钥迁移。当前证书 SHA-256 为 `e6c9763deaa9dfe2c9111c077ce84282fb7764dd6a40028746beb53eba22f078`。
