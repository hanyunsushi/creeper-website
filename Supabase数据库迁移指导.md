# Supabase数据库迁移指导

## 🚨 重要说明
当前错误 `invalid input syntax for type integer: "30.5"` 表明数据库字段类型仍为整数类型，需要执行数据库迁移来支持小数。

## 🎯 迁移目标
将以下字段从 `integer` 类型改为 `numeric` 类型以支持小数：
- `items.price` → `NUMERIC(10,2)` (支持到分)
- `items.lifespan` → `NUMERIC(10,1)` (支持到0.1天)
- `fixed_expenses.amount` → `NUMERIC(10,2)` (支持到分)
- `fixed_expenses.duration_days` → `NUMERIC(10,1)` (支持到0.1天)

## 📋 执行步骤

### 步骤1：登录Supabase Dashboard
1. 打开 https://supabase.com/dashboard
2. 选择您的项目
3. 进入 "SQL Editor"

### 步骤2：检查当前表结构
```sql
-- 执行此查询查看当前字段类型
SELECT 
    table_name,
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_name IN ('items', 'fixed_expenses') 
    AND column_name IN ('price', 'lifespan', 'amount', 'duration_days')
    AND table_schema = 'public'
ORDER BY table_name, column_name;
```

**期望看到的当前状态：**
```
table_name      | column_name    | data_type | is_nullable
items           | price          | integer   | NO
items           | lifespan       | integer   | NO  
fixed_expenses  | amount         | integer   | NO
fixed_expenses  | duration_days  | integer   | NO
```

### 步骤3：执行字段类型迁移
⚠️ **重要：逐个执行以下命令，不要一次性全部执行**

```sql
-- 修改 items.price 字段
ALTER TABLE items 
ALTER COLUMN price TYPE NUMERIC(10,2),
ALTER COLUMN price DROP NOT NULL;
```

```sql
-- 修改 items.lifespan 字段  
ALTER TABLE items 
ALTER COLUMN lifespan TYPE NUMERIC(10,1),
ALTER COLUMN lifespan DROP NOT NULL;
```

```sql
-- 修改 fixed_expenses.amount 字段
ALTER TABLE fixed_expenses
ALTER COLUMN amount TYPE NUMERIC(10,2),
ALTER COLUMN amount DROP NOT NULL;
```

```sql
-- 修改 fixed_expenses.duration_days 字段
ALTER TABLE fixed_expenses
ALTER COLUMN duration_days TYPE NUMERIC(10,1),
ALTER COLUMN duration_days DROP NOT NULL;
```

### 步骤4：验证迁移结果
```sql
-- 验证字段类型已正确修改
SELECT 
    table_name,
    column_name,
    data_type,
    numeric_precision,
    numeric_scale,
    is_nullable
FROM information_schema.columns 
WHERE table_name IN ('items', 'fixed_expenses') 
    AND column_name IN ('price', 'lifespan', 'amount', 'duration_days')
    AND table_schema = 'public'
ORDER BY table_name, column_name;
```

**期望看到的结果：**
```
table_name      | column_name    | data_type | precision | scale | nullable
items           | price          | numeric   | 10        | 2     | YES
items           | lifespan       | numeric   | 10        | 1     | YES
fixed_expenses  | amount         | numeric   | 10        | 2     | YES  
fixed_expenses  | duration_days  | numeric   | 10        | 1     | YES
```

### 步骤5：测试小数值插入
```sql
-- 测试插入小数值（使用您的实际user_id）
INSERT INTO items (id, category, name, price, lifespan, "startDate", "endDate", user_id) 
VALUES (
    gen_random_uuid(), 
    'test', 
    'test item', 
    99.99, 
    30.5, 
    CURRENT_DATE, 
    CURRENT_DATE + INTERVAL '30 days',
    '您的实际user_id'  -- 请替换为您的真实user_id
);
```

### 步骤6：清理测试数据
```sql
-- 删除测试数据
DELETE FROM items WHERE category = 'test' AND name = 'test item';
```

## 🔍 故障排除

### 问题1：权限不足
**错误：** `permission denied for table items`
**解决：** 确保您是项目的所有者或有管理员权限

### 问题2：表不存在
**错误：** `relation "items" does not exist`
**解决：** 检查表名是否正确，或者表是否已创建

### 问题3：字段不存在
**错误：** `column "price" of relation "items" does not exist`
**解决：** 检查字段名是否正确，注意大小写

### 问题4：数据类型转换失败
**错误：** `cannot cast type integer to numeric`
**解决方法：**
```sql
-- 如果直接转换失败，使用以下方法：
ALTER TABLE items 
ALTER COLUMN price TYPE NUMERIC(10,2) USING price::NUMERIC(10,2);
```

## ✅ 验证成功标志

迁移成功后，您应该能够：
1. 在应用中输入小数值（如99.99、30.5）
2. 清空数值字段设置为NULL
3. 看到流畅的输入体验
4. 数据正确保存到数据库

## 🔄 回滚方案（如果需要）

如果迁移出现问题，可以回滚：
```sql
-- 回滚到整数类型（注意：会丢失小数部分）
ALTER TABLE items 
ALTER COLUMN price TYPE INTEGER USING ROUND(price),
ALTER COLUMN price SET NOT NULL;

ALTER TABLE items 
ALTER COLUMN lifespan TYPE INTEGER USING ROUND(lifespan),
ALTER COLUMN lifespan SET NOT NULL;
```

## 📞 需要帮助？

如果遇到问题：
1. 检查SQL执行结果是否有错误信息
2. 确认您的用户权限
3. 提供具体的错误信息以便进一步协助

完成迁移后，重新测试应用程序，错误应该解决！ 