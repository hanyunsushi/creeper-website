-- 数据库迁移脚本：支持数值字段NULL值和小数
-- 执行日期：2024年
-- 重要：请在Supabase Dashboard的SQL Editor中逐步执行以下命令

-- 1. 检查当前表结构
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

-- 2. 修改 items 表结构
-- 修改 price 字段：允许NULL值并支持小数
ALTER TABLE items 
ALTER COLUMN price TYPE NUMERIC(10,2),
ALTER COLUMN price DROP NOT NULL;

-- 修改 lifespan 字段：允许NULL值并支持小数
ALTER TABLE items 
ALTER COLUMN lifespan TYPE NUMERIC(10,1),
ALTER COLUMN lifespan DROP NOT NULL;

-- 3. 修改 fixed_expenses 表结构  
-- 修改 amount 字段：允许NULL值并支持小数
ALTER TABLE fixed_expenses
ALTER COLUMN amount TYPE NUMERIC(10,2),
ALTER COLUMN amount DROP NOT NULL;

-- 修改 duration_days 字段：允许NULL值并支持小数
ALTER TABLE fixed_expenses
ALTER COLUMN duration_days TYPE NUMERIC(10,1),
ALTER COLUMN duration_days DROP NOT NULL;

-- 4. 验证字段类型修改结果
SELECT 
    table_name,
    column_name,
    data_type,
    numeric_precision,
    numeric_scale,
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_name IN ('items', 'fixed_expenses') 
    AND column_name IN ('price', 'lifespan', 'amount', 'duration_days')
    AND table_schema = 'public'
ORDER BY table_name, column_name;

-- 5. 可选：更新现有数据，将 0 值转换为 NULL
-- 如果您希望将现有的 0 值转换为 NULL，请取消下面注释：

-- UPDATE items 
-- SET price = NULL 
-- WHERE price = 0;

-- UPDATE items 
-- SET lifespan = NULL 
-- WHERE lifespan = 0;

-- UPDATE fixed_expenses 
-- SET amount = NULL 
-- WHERE amount = 0;

-- UPDATE fixed_expenses 
-- SET duration_days = NULL 
-- WHERE duration_days = 0;

-- 6. 添加注释说明字段含义
COMMENT ON COLUMN items.price IS '价格(元)，NUMERIC(10,2)，支持小数，可为空';
COMMENT ON COLUMN items.lifespan IS '使用寿命(天)，NUMERIC(10,1)，支持小数，可为空';
COMMENT ON COLUMN fixed_expenses.amount IS '金额，NUMERIC(10,2)，支持小数，可为空';
COMMENT ON COLUMN fixed_expenses.duration_days IS '持续天数，NUMERIC(10,1)，支持小数，可为空';

-- 7. 测试插入小数值
-- 测试 items 表
INSERT INTO items (id, category, name, price, lifespan, "startDate", "endDate", user_id) 
VALUES (
    gen_random_uuid(), 
    'test', 
    'test item', 
    99.99, 
    30.5, 
    CURRENT_DATE, 
    CURRENT_DATE + INTERVAL '30 days',
    '00000000-0000-0000-0000-000000000000'
) 
ON CONFLICT DO NOTHING;

-- 测试 fixed_expenses 表
INSERT INTO fixed_expenses (id, type, name, amount, currency, start_date, duration_days, end_date, user_id) 
VALUES (
    gen_random_uuid(), 
    'test', 
    'test expense', 
    123.45, 
    'CNY', 
    CURRENT_DATE, 
    30.5, 
    CURRENT_DATE + INTERVAL '30 days',
    '00000000-0000-0000-0000-000000000000'
) 
ON CONFLICT DO NOTHING;

-- 8. 清理测试数据（可选）
-- DELETE FROM items WHERE category = 'test' AND name = 'test item';
-- DELETE FROM fixed_expenses WHERE type = 'test' AND name = 'test expense'; 