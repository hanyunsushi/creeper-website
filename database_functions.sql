-- 创建获取用户数量的RPC函数
-- 这个函数需要在Supabase的SQL编辑器中执行

CREATE OR REPLACE FUNCTION get_user_count()
RETURNS INTEGER AS $$
BEGIN
  RETURN (SELECT COUNT(*) FROM auth.users WHERE deleted_at IS NULL);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER; 