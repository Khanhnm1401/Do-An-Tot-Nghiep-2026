import { Alert, Button, Card, Form, Input, Typography, message } from 'antd';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../../stores/authStore';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const login = useAuthStore((s) => s.login);
  const loading = useAuthStore((s) => s.loading);

  const onFinish = async (values) => {
    try {
      const user = await login(values);
      message.success('Đăng nhập thành công');
      const redirect = location.state?.from || (user.role === 'admin' ? '/admin' : '/');
      navigate(redirect);
    } catch (e) {
      message.error(e.message);
    }
  };

  return (
    <div style={{ maxWidth: 420, margin: '40px auto' }}>
      <Card>
        <Typography.Title level={3}>Đăng nhập</Typography.Title>
        <Alert
          type="info"
          showIcon
          style={{ marginBottom: 16 }}
          message="Demo: admin@shop.com / admin123 hoặc customer@shop.com / 123456"
        />
        <Form layout="vertical" onFinish={onFinish}>
          <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email' }]}>
            <Input placeholder="email@example.com" />
          </Form.Item>
          <Form.Item name="password" label="Mật khẩu" rules={[{ required: true }]}>
            <Input.Password />
          </Form.Item>
          <Button type="primary" htmlType="submit" block loading={loading}>
            Đăng nhập
          </Button>
        </Form>
        <div style={{ marginTop: 16 }}>
          Chưa có tài khoản? <Link to="/register">Đăng ký</Link>
        </div>
      </Card>
    </div>
  );
}
