import { Alert, Button, Card, Divider, Form, Input, Tabs, Typography, message } from 'antd';
import { GoogleOutlined } from '@ant-design/icons';
import { GoogleLogin, GoogleOAuthProvider } from '@react-oauth/google';
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { useAuthStore } from '../../../stores/authStore';
import { colors } from '../../../theme/tokens';
import { passwordRules } from '../../../constants/password';

const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

function GoogleAuthBlock({ mode = 'login', onSuccess, onError }) {
  if (!googleClientId) {
    return (
      <Alert
        type="warning"
        showIcon
        icon={<GoogleOutlined />}
        message="Chưa bật đăng nhập Google"
        description="Thêm cùng một Client ID vào frontend/.env (VITE_GOOGLE_CLIENT_ID) và backend/.env (GOOGLE_CLIENT_ID), rồi restart cả hai server. Xem HUONG_DAN_CHAY.md mục Google OAuth."
      />
    );
  }

  return (
    <div className="gs-google-auth">
      <GoogleLogin
        onSuccess={onSuccess}
        onError={onError}
        useOneTap={false}
        theme="outline"
        size="large"
        width="360"
        text={mode === 'register' ? 'signup_with' : 'signin_with'}
        shape="rectangular"
        locale="vi"
        auto_select={false}
        context={mode === 'register' ? 'signup' : 'signin'}
      />
    </div>
  );
}

function AuthForm() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const login = useAuthStore((s) => s.login);
  const register = useAuthStore((s) => s.register);
  const loginWithGoogle = useAuthStore((s) => s.loginWithGoogle);
  const loading = useAuthStore((s) => s.loading);

  const activeTab = searchParams.get('tab') === 'register' ? 'register' : 'login';

  const setTab = (key) => {
    if (key === 'register') setSearchParams({ tab: 'register' });
    else setSearchParams({});
  };

  const redirectAfter = (user) => {
    const redirect = location.state?.from || (user?.role === 'admin' ? '/admin' : '/');
    navigate(redirect);
  };

  const onLogin = async (values) => {
    try {
      const user = await login(values);
      message.success('Đăng nhập thành công');
      redirectAfter(user);
    } catch (e) {
      message.error(e.message);
    }
  };

  const onRegister = async (values) => {
    try {
      const result = await register(values);
      if (result?.requiresEmailVerification) {
        message.success(result.message || 'Kiểm tra email để xác minh tài khoản');
        setTab('login');
        return;
      }
      message.success('Đăng ký thành công');
      redirectAfter(result?.user || { role: 'customer' });
    } catch (e) {
      message.error(e.message);
    }
  };

  const onGoogleSuccess = async (credentialResponse) => {
    try {
      const idToken = credentialResponse?.credential;
      if (!idToken) throw new Error('Không nhận được token Google');
      const { user, isNewUser } = await loginWithGoogle(idToken);
      message.success(isNewUser ? 'Đăng ký Google thành công' : 'Đăng nhập Google thành công');
      redirectAfter(user);
    } catch (e) {
      message.error(e.message);
    }
  };

  const onGoogleError = () => message.error('Google xác thực thất bại. Kiểm tra Client ID và origin http://localhost:5173');

  const loginPane = (
    <>
      <Alert
        type="info"
        showIcon
        style={{ marginBottom: 16 }}
        message="Demo: admin@shop.com / admin123 · customer@shop.com / 123456"
        description="Tài khoản demo cũ vẫn đăng nhập được. Mật khẩu mới (đăng ký/đổi) tối thiểu 8 ký tự."
      />
      <Form layout="vertical" onFinish={onLogin}>
        <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email' }]}>
          <Input placeholder="email@example.com" />
        </Form.Item>
        <Form.Item name="password" label="Mật khẩu" rules={[{ required: true }]}>
          <Input.Password />
        </Form.Item>
        <div style={{ textAlign: 'right', marginBottom: 12 }}>
          <Link to="/forgot-password" style={{ fontSize: 13 }}>
            Quên mật khẩu?
          </Link>
        </div>
        <Button type="primary" htmlType="submit" block loading={loading}>
          Đăng nhập
        </Button>
      </Form>

      <Divider plain>hoặc tiếp tục với Google</Divider>
      <GoogleAuthBlock mode="login" onSuccess={onGoogleSuccess} onError={onGoogleError} />
    </>
  );

  const registerPane = (
    <>
      <Form layout="vertical" onFinish={onRegister}>
        <Form.Item name="fullName" label="Họ tên" rules={[{ required: true, min: 2 }]}>
          <Input placeholder="Nguyễn Văn A" />
        </Form.Item>
        <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email' }]}>
          <Input placeholder="email@example.com" />
        </Form.Item>
        <Form.Item name="phone" label="Số điện thoại">
          <Input placeholder="09xxxxxxx" />
        </Form.Item>
        <Form.Item name="password" label="Mật khẩu" rules={passwordRules}>
          <Input.Password />
        </Form.Item>
        <Button type="primary" htmlType="submit" block loading={loading}>
          Tạo tài khoản
        </Button>
      </Form>

      <Divider plain>hoặc đăng ký nhanh bằng Google</Divider>
      <GoogleAuthBlock mode="register" onSuccess={onGoogleSuccess} onError={onGoogleError} />
      <Typography.Paragraph type="secondary" style={{ marginTop: 12, marginBottom: 0, fontSize: 12 }}>
        Lần đầu dùng Google sẽ tự tạo tài khoản khách hàng (không cần mật khẩu).
      </Typography.Paragraph>
    </>
  );

  return (
    <div style={{ maxWidth: 420, margin: '40px auto' }}>
      <Card>
        <Typography.Title
          level={3}
          style={{ color: colors.dustyDeep, fontFamily: 'Cormorant Garamond, serif', marginBottom: 8 }}
        >
          Tài khoản
        </Typography.Title>
        <Tabs
          activeKey={activeTab}
          onChange={setTab}
          items={[
            { key: 'login', label: 'Đăng nhập', children: loginPane },
            { key: 'register', label: 'Đăng ký', children: registerPane },
          ]}
        />
      </Card>
    </div>
  );
}

export default function LoginPage() {
  if (!googleClientId) return <AuthForm />;
  return (
    <GoogleOAuthProvider clientId={googleClientId}>
      <AuthForm />
    </GoogleOAuthProvider>
  );
}
