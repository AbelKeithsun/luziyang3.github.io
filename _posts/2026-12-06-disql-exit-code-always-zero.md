---
title: 达梦 disql 的退出码恒为 0，以及我怎么把它变成真的
date: 2026-12-06 10:30:00 +0800
categories: [数据库, 达梦]
tags: [DM8, disql, CI, Shell, 排障]
description: disql 脚本模式下无论成功失败都返回 0，CI 里等于没有门禁。记录我拆解的四个硬伤与 dm8-disql / dm8-dmq 的解法。
---

接达梦 DM8 做自动化，最大的问题不是 SQL 写不对，而是<b>失败了你不知道</b>。

## 问题：退出码恒为 0

disql 跑脚本有两种常见姿势：

```bash
disql `file.sql`      # 早期文档写法
disql < file.sql      # stdin 管道
```

这两种方式下，SQL 报错也照样返回 `0`。你写一段 CI 校验：

```bash
disql < migrate.sql && echo "迁移成功"
```

会看到"迁移成功"——哪怕脚本第一句就 `table or view does not exist`。

> 这不是我推测。在 Jenkins 流水线里，这意味着数据库变更的门禁形同虚设：脚本失败、流水线绿灯、
> 下游服务拿不到新表，问题要到运行时才暴露。

## 一并踩到的另外三个坑

等我认真去包装 disql 的时候，发现退出码只是四个硬伤之一：

**1. 密码里的 `@` 和 `#`**

登录串格式是 `USER/PWD@HOST`。密码里带 `@` 或 `#` 时解析直接错位，报：

```
[-70028] Create SOCKET connection failure
```

看起来像网络问题，实际是密码被截断了。这个错误信息极具误导性——排查方向完全错了。

**2. 容器里的 locale**

精简镜像默认 `POSIX` locale，disql 按 GBK 解码 UTF-8 脚本。中文注释会吞掉收尾引号，报 `[-2048]` / `[-2007]`。
更阴的是：中文注释如果在脚本末尾，报错行号会指向后面的空行。

**3. `LD_LIBRARY_PATH`**

需要指向 disql 所在目录，否则找不到 `libdisql_dll.so`。不同安装方式路径不一样：
`/opt/dmdbms/bin`、`/home/dmdba/dmdbms/bin`、`$HOME/dmdbms/bin` 都常见。

## 解法一：dm8-disql（Linux / 容器环境）

[`dm8-disql`](https://github.com/AbelKeithsun/dm8-disql) 是一层 shell 包装，**不重写任何 SQL**，只把四个坑包掉：

```bash
# 安装
git clone https://github.com/AbelKeithsun/dm8-disql.git
cd dm8-disql
scripts/install.sh          # 软链到 ~/.local/bin/dm-disql
```

核心机制：

| 坑 | 处理方式 |
|---|---|
| 密码含 `@`/`#` | 登录串密码自动加双引号 |
| locale | 强制 `LC_ALL=en_US.UTF-8` |
| 库路径 | 自动探测四个常见目录，也可用 `DM_DISQL` 指定 |
| 退出码 | 扫描输出里的 `[-xxxxx]` / `DISQL-xxxxx` 错误码，变成真实 0/1 |

关键设计是<b>错误模式检测</b>：disql 自己不给退出码，那就从输出里认错误码。正则同时匹配两种格式，
只要出现就判失败。这比"检测有没有输出"可靠得多——成功也会有输出。

另外支持两种运行位置，同一套参数：

```bash
dm-disql -e "SELECT 1"              # 本机
DM_CONTAINER=dm8 dm-disql -e "..."  # docker exec 进容器
```

## 解法二：dm8-dmq（macOS / 没有 disql 的机器）

达梦官方只提供 Windows / Linux 版 disql，**没有 macOS 构建**。Mac 上的常规做法是起容器再 `docker exec`，
但每台机器都要装 Docker、拉镜像，容器里还带着上面那一堆坑。

[`dm8-dmq`](https://github.com/AbelKeithsun/dm8-dmq) 换了个思路：**不包装 disql，直接走 JDBC**。

纯 Java 单文件 + `DmJdbcDriver18.jar`，无构建工具、无第三方依赖：

```bash
git clone https://github.com/AbelKeithsun/dm8-dmq.git
cd dm8-dmq
scripts/install.sh          # 取驱动 + 软链到 ~/.local/bin/dmq
```

```bash
dmq -e "SELECT CURRENT_USER FROM DUAL"   # 一次性 SQL
dmq -f migrate.sql                       # 脚本
echo "SELECT 1" | dmq                    # stdin
dmq --tx -f batch.sql                    # 手工事务
```

因为是自己实现的客户端，退出码天然真实：

```
0  成功
1  SQL 出错
2  用法或环境错误
```

一个细节值得说：**SQL 分句器**。SQL 里有分号，但 PL/SQL 块内部、字符串字面量、注释里的分号不是语句分隔符。
简单按 `;` 切分会在存储过程里翻车。`Dmq.java` 的分句器正确处理了这三种情况，还有 `/` 结束符（SQL*Plus 风格）。

## 为什么两个项目都要附 SKILL.md

两个仓库根目录都有 `SKILL.md`，可以直接作为 Agent Skill 加载。

这是个趋势：工具不再只给人用。我把"这个工具什么时候用、参数什么意思、坑在哪"写成结构化文档，
AI 工具加载后就能正确使用它——包括**知道什么时候不该用**（比如 `dm8-disql` 在 macOS 上应该改用 `dm8-dmq`）。

```bash
# AI 助手里直接说"用 dm-disql 执行这段 SQL"，它会读 SKILL.md
# 而不是凭猜测猜一个 --help 都没看过的参数
```

## 小结

排障类工具的价值往往不在功能多，而在<b>把失败变得诚实</b>：

- 退出码要真实，不能恒 0
- 错误信息要指向真因，不能报一个误导方向的网络错误
- 环境差异要自动适配，不能靠人肉记忆三个库路径

这三条是我在做 `dm8-disql` 和 `dm8-dmq` 时反复对照的标准。也是我判断一个运维工具能不能进流水线的标准。
