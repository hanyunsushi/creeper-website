# Supabase 数据库修改说明

## 需要添加的字段

为了支持冻结功能，需要在 `fixed_expenses` 表中添加 `is_frozen` 字段。

## 执行步骤

### 方法一：通过 Supabase Dashboard

1. 登录 Supabase Dashboard：https://supabase.com/dashboard
2. 选择您的项目
3. 进入 "Table Editor"
4. 找到 `fixed_expenses` 表
5. 点击表名旁边的 "Edit" 按钮
6. 添加新列：
   - **列名**: `is_frozen`
   - **类型**: `boolean`
   - **默认值**: `false`
   - **是否可为空**: 取消勾选（NOT NULL）

### 方法二：通过 SQL Editor

1. 在 Supabase Dashboard 中进入 "SQL Editor"
2. 执行以下 SQL 命令：

```sql
-- 添加 is_frozen 字段到 fixed_expenses 表
ALTER TABLE fixed_expenses 
ADD COLUMN is_frozen BOOLEAN NOT NULL DEFAULT false;

-- 可选：添加注释说明
COMMENT ON COLUMN fixed_expenses.is_frozen IS '是否冻结该项目，冻结后不参与总价计算';
```

### 方法三：通过 Supabase CLI (如果您使用了迁移文件)

1. 创建新的迁移文件：
```bash
supabase migration new add_is_frozen_to_fixed_expenses
```

2. 在生成的迁移文件中添加：
```sql
-- 20240120000000_add_is_frozen_to_fixed_expenses.sql
ALTER TABLE fixed_expenses 
ADD COLUMN is_frozen BOOLEAN NOT NULL DEFAULT false;
```

3. 应用迁移：
```bash
supabase db push
```

## 验证修改

执行以下 SQL 查询来验证字段是否正确添加：

```sql
-- 查看表结构
SELECT column_name, data_type, is_nullable, column_default 
FROM information_schema.columns 
WHERE table_name = 'fixed_expenses' 
AND table_schema = 'public';

-- 测试查询所有记录（包含新字段）
SELECT * FROM fixed_expenses LIMIT 5;
```

## 数据迁移（如果需要）

如果您有现有数据需要处理，可以执行：

```sql
-- 将所有现有记录的 is_frozen 设置为 false（这是默认值，通常不需要）
UPDATE fixed_expenses 
SET is_frozen = false 
WHERE is_frozen IS NULL;
```

## 完成后的表结构

修改后，`fixed_expenses` 表应该包含以下字段：

- `id` (uuid, 主键)
- `type` (text)
- `name` (text) 
- `amount` (numeric)
- `currency` (text)
- `start_date` (date)
- `duration_days` (integer)
- `end_date` (date)
- `is_frozen` (boolean) ← **新增字段**
- `created_at` (timestamp)
- `user_id` (uuid, 外键)

## 权限检查

确保您的 RLS (Row Level Security) 策略允许用户更新 `is_frozen` 字段：

```sql
-- 检查现有策略
SELECT * FROM pg_policies WHERE tablename = 'fixed_expenses';

-- 如果需要，更新更新策略以包含新字段
-- (通常现有的策略应该已经涵盖了所有字段)
```

完成这些步骤后，您的应用就可以正常使用冻结功能了！ 