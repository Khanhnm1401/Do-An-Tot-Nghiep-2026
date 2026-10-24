import { Alert, Button, Card, Divider, Form, Input, Typography, message } from 'antd';
import { GoogleOutlined } from '@ant-design/icons';
import { GoogleLogin, GoogleOAuthProvider } from '@react-oauth/google';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../../stores/authStore';
import { colors } from '../../../theme/tokens';

const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

function LoginForm() {
  const navigate = useNavigate();
  const location = useLocation();
  const login = useAuthStore((s) => s.login);
  const loginWithGoogle = useAuthStore((s) => s.loginWithGoogle);
  const loading = useAuthStore((s) => s.loading);

  const redirectAfter = (user) => {
    const redirect = location.state?.from || (user.role === 'admin' ? '/admin' : '/');
    navigate(redirect);
  };

  const onFinish = async (values) => {
    try {
      const user = await login(values);
      message.success('Đăng nhập thành công');
      redirectAfter(user);
    } catch (e) {
      message.error(e.message);
    }
  };

  const onGoogleSuccess = async (credentialResponse) => {
    try {
      const idToken = credentialResponse?.credential;
      if (!idToken) throw new Error('Không nhận được token Google');
      const user = await loginWithGoogle(idToken);
      message.success('Đăng nhập Google thành công');
      redirectAfter(user);
    } catch (e) {
      message.error(e.message);
    }
  };

  return (
    <div style={{ maxWidth: 420, margin: '40px auto' }}>
      <Card>
        <Typography.Title level={3} style={{ color: colors.dustyDeep, fontFamily: 'Cormorant Garamond, serif' }}>
          Đăng nhập
        </Typography.Title>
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

        <Divider plain>hoặc</Divider>

        {googleClientId ? (
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <GoogleLogin
              onSuccess={onGoogleSuccess}
              onError={() => message.error('Đăng nhập Google thất bại')}
              useOneTap={false}
              theme="outline"
              size="large"
              width="100%"
              text="signin_with"
              shape="rectangular"
              locale="vi"
            />
          </div>
        ) : (
          <Alert
            type="warning"
            showIcon
            icon={<GoogleOutlined />}
            message="Chưa cấu hình Google Login"
            description="Thêm VITE_GOOGLE_CLIENT_ID (frontend) và GOOGLE_CLIENT_ID (backend) từ Google Cloud Console, rồi restart."
          />
        )}

        <div style={{ marginTop: 16 }}>
          Chưa có tài khoản? <Link to="/register">Đăng ký</Link>
        </div>
      </Card>
    </div>
  );
}

export default function LoginPage() {
  if (!googleClientId) return <LoginForm />;
  return (
    <GoogleOAuthProvider clientId={googleClientId}>
      <LoginForm />
    </GoogleOAuthProvider>
  );
}
