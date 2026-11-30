import { useState } from 'react';
import { Alert, Button, Card, Divider, Form, Input, Space, Tabs, Typography, message } from 'antd';
import { CheckCircleOutlined, CopyOutlined, GoogleOutlined, MailOutlined } from '@ant-design/icons';
import { GoogleLogin, GoogleOAuthProvider } from '@react-oauth/google';
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { useAuthStore } from '../../../stores/authStore';
import { colors, radii, shadows } from '../../../theme/tokens';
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

function VerifyHint({ url, onClear }) {
  if (!url) return null;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      message.success('Đã sao chép link xác minh');
    } catch {
      message.error('Không sao chép được — dùng nút Xác minh bên dưới');
    }
  };

  return (
    <div
      className="gs-verify-panel"
      style={{
        marginBottom: 16,
        padding: '16px 16px 14px',
        borderRadius: radii.md,
        border: `1px solid ${colors.blushDeep}`,
        background: `linear-gradient(145deg, ${colors.cream} 0%, ${colors.blush}33 100%)`,
        boxShadow: shadows.soft,
        position: 'relative',
      }}
    >
      <button
        type="button"
        aria-label="Đóng"
        onClick={onClear}
        style={{
          position: 'absolute',
          top: 8,
          right: 10,
          border: 'none',
          background: 'transparent',
          color: colors.textMuted,
          cursor: 'pointer',
          fontSize: 16,
          lineHeight: 1,
          padding: 4,
        }}
      >
        ×
      </button>

      <Space align="start" size={12} style={{ marginBottom: 12, paddingRight: 20 }}>
        <span
          style={{
            width: 36,
            height: 36,
            borderRadius: '50%',
            background: colors.dusty,
            color: colors.white,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <MailOutlined />
        </span>
        <div>
          <Typography.Text strong style={{ color: colors.dustyDeep, display: 'block', fontSize: 15 }}>
            Sẵn sàng xác minh email
          </Typography.Text>
          <Typography.Text style={{ color: colors.textMuted, fontSize: 13 }}>
            Đã gửi thư (kiểm tra cả Spam). Hoặc bấm nút bên dưới để kích hoạt ngay.
          </Typography.Text>
        </div>
      </Space>

      <Button
        type="primary"
        block
        size="large"
        icon={<CheckCircleOutlined />}
        href={url}
        style={{
          background: colors.dustyDeep,
          borderColor: colors.dustyDeep,
          fontWeight: 600,
          height: 44,
          marginBottom: 8,
        }}
      >
        Xác minh email ngay
      </Button>
      <Button block icon={<CopyOutlined />} onClick={copyLink}>
        Sao chép link
      </Button>
    </div>
  );
}

function AuthForm() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const [loginForm] = Form.useForm();
  const login = useAuthStore((s) => s.login);
  const register = useAuthStore((s) => s.register);
  const loginWithGoogle = useAuthStore((s) => s.loginWithGoogle);
  const resendVerification = useAuthStore((s) => s.resendVerification);
  const loading = useAuthStore((s) => s.loading);
  const [devVerifyUrl, setDevVerifyUrl] = useState(null);
  const [needsVerify, setNeedsVerify] = useState(false);
  const [resending, setResending] = useState(false);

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
      setNeedsVerify(false);
      const user = await login(values);
      message.success('Đăng nhập thành công');
      redirectAfter(user);
    } catch (e) {
      const msg = e.message || '';
      if (msg.toLowerCase().includes('xác minh')) {
        setNeedsVerify(true);
      }
      message.error(msg);
    }
  };

  const onResend = async () => {
    const email = loginForm.getFieldValue('email');
    if (!email) {
      message.warning('Nhập email trước khi gửi lại');
      return;
    }
    setResending(true);
    try {
      const data = await resendVerification(email);
      if (data?.devVerifyUrl) {
        setDevVerifyUrl(data.devVerifyUrl);
        message.success('Đã tạo link xác minh — dùng link trên form');
      } else {
        message.success(data?.message || 'Đã gửi lại link xác minh');
      }
    } catch (e) {
      message.error(e.message);
    } finally {
      setResending(false);
    }
  };

  const onRegister = async (values) => {
    try {
      const result = await register(values);
      if (result?.requiresEmailVerification) {
        if (result.devVerifyUrl) {
          setDevVerifyUrl(result.devVerifyUrl);
          loginForm.setFieldsValue({ email: values.email });
          message.success('Đăng ký OK — dùng link xác minh trên form (SMTP chưa cấu hình)');
        } else {
          message.success(result.message || 'Kiểm tra email để xác minh tài khoản');
        }
        setNeedsVerify(true);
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
      <VerifyHint url={devVerifyUrl} onClear={() => setDevVerifyUrl(null)} />
      {needsVerify && !devVerifyUrl && (
        <Alert
          type="warning"
          showIcon
          style={{ marginBottom: 16 }}
          message="Email chưa xác minh"
          description="Bấm «Gửi lại link xác minh» — hệ thống gửi thư và hiện nút kích hoạt trên form."
        />
      )}
      <Form form={loginForm} layout="vertical" onFinish={onLogin}>
        <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email' }]}>
          <Input placeholder="email@example.com" />
        </Form.Item>
        <Form.Item name="password" label="Mật khẩu" rules={[{ required: true }]}>
          <Input.Password />
        </Form.Item>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 12,
            gap: 8,
            flexWrap: 'wrap',
          }}
        >
          <Button type="link" size="small" style={{ padding: 0 }} loading={resending} onClick={onResend}>
            Gửi lại link xác minh
          </Button>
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
      <VerifyHint url={devVerifyUrl} onClear={() => setDevVerifyUrl(null)} />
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
