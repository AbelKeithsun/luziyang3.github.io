---
title: 一个恒真条件导致的授权绕过：Postgres 子查询里的列名遮蔽
date: 2026-08-20 15:10:00 +0800
categories: [数据库, 排障]
tags: [PostgreSQL, SQL, 安全, 授权]
description: EXISTS 子查询里未限定的列名会被解析成内层列，条件静默退化成恒真。记录根因、判别法与两道防线。
---

这是我见过<b>最安静的一类安全 bug</b>：SQL 正常执行、正常返回、不报任何错，
但鉴权判定对任何主体都通过。

## 现象

系统里有一个 per-Agent 的探针目标白名单（allowlist）。预期行为：

- Agent A 有自己的白名单行 → 放行
- Agent A 没有自己的行、但系统里存在 B 的行 → **拒绝**

实际行为：只要系统里存在<b>任意一行</b>白名单，任何 Agent 都被放行。

排查时最迷惑的一点：单独测"有白名单的 Agent 能通过"，测试是绿的。
问题只在"邻居有、自己无"的对照场景里出现。

## 根因

判定逻辑大致是这样（简化）：

```sql
EXISTS (
  SELECT 1
  FROM probe_allowlist n
  WHERE n.fk_id = fk_id          -- ← 这里
)
```

写的人的意图是「存在一条属于当前主体的白名单行」。
但右侧的 `fk_id` **没有加外层别名**。

Postgres 的名字解析规则是：未限定的列名优先解析为**内层作用域**能看到的列。
于是：

```sql
WHERE n.fk_id = fk_id
-- 被解析成
WHERE n.fk_id = n.fk_id
```

恒真。只要 `probe_allowlist` 表里有任意一行，`EXISTS` 就为 true。

<b>不报错、不告警、不慢</b>——查询计划甚至可能更优，因为条件被简化掉了。

## 正确写法

给外层加别名并显式绑定：

```sql
SELECT ...
FROM probe_target a
WHERE a.id = $1
  AND EXISTS (
    SELECT 1
    FROM probe_allowlist n
    WHERE n.fk_id = a.id          -- ← 外层 a.id，不是裸 fk_id
  )
```

或者用相关子查询的显式形式：

```sql
WHERE EXISTS (
  SELECT 1 FROM probe_allowlist n
  WHERE n.fk_id = probe_target.id
)
```

关键只有一条：<b>子查询里引用外层列，必须写成 `外层别名.列名`</b>。
裸列名在多层查询里是歧义的，解析器替你选的那个方向，未必是你想的那个。

## 判别法：什么时候该怀疑恒真

这类 bug 有一个行为特征可以拿来当信号：

> **"自己没有"的场景没有被任何测试覆盖。**

写测试时的直觉是测"正常路径"——有数据、能通过。但恒真条件的失败模式恰恰是
"没有数据也通过"。所以判别口径是：

1. 找出所有含 `EXISTS` / `IN (子查询)` / 相关子查询的鉴权 SQL
2. 检查子查询里有没有**裸列名**（同名列在内外层都存在）
3. 对每一条写一个**邻居有、自己无**的对照测试

第 3 条是关键。只测"自己有无"抓不到恒真退化——因为恒真条件下"自己有"也通过，
测试照样绿。

## 两道防线

**第一道：SQL 层**

所有含子查询的鉴权 SQL 一律外层加别名。这条可以进 code review 清单：
看到 `WHERE 某列 = 某列` 就要停一下，确认两个 `某列` 是不是同一层的。

**第二道：测试层**

为跨主体隔离写对照测试，命名直接说明意图：

```text
TestProbeTargetsAllowlistIsPerAgentNotAnyAgent
```

测试名里带 `NotAnyAgent`，后来的人一眼就知道这条测试在防什么。

## 延伸：另一类同源问题

列名遮蔽是"作用域解析"的一类，同类还有：

- **JOIN 时两侧同名列**不加限定，结果随解析顺序变化
- **CTE 与外层同名**，外层引用被 CTE 内部列遮蔽
- **`UPDATE ... FROM`** 里 SET 侧的裸列名可能来自 FROM 的表而非 UPDATE 的表

它们的共同点是：<b>SQL 不报歧义错误，而是默默选一个</b>。

Postgres 在这里其实给了工具——打开 `EXPLAIN` 或者用 `psql` 的 `\d` 看列归属，
但最可靠的还是写的时候就带上别名。多打七个字符，换掉一类静默的安全 bug，很划算。
