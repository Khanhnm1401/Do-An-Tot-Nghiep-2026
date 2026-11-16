import { useEffect, useState } from 'react';
import { Alert, Button, Card, Result, Typography, message } from 'antd';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { authApi } from '../../../api/auth.api';
import { useAuthStore } from '../../../stores/authStore';
import { colors } from '../../../theme/tokens';

export default function VerifyEmailPage() {
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const navigate = useNavigate();
  const afterLogin = useAuthStore((s) => s.afterLogin);
  const [status, setStatus] = useState(token ? 'loading' : 'missing');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token) return undefined;
    let cancelled = false;
    (async () => {
      try {
        const res = await authApi.verifyEmail({ token });
        if (cancelled) return;
        await afterLogin(res.data.user, res.data.token);
        setStatus('ok');
        message.success('Email đã xác minh');
        setTimeout(() => navigate('/'), 1500);
      } catch (e) {
        if (cancelled) return;
        setStatus('error');
        setError(e.message || 'Xác minh thất bại');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [token, afterLogin, navigate]);

  return (
    <div style={{ maxWidth: 480, margin: '48px auto', padding: '0 16px' }}>
      <Card>
        <Typography.Title level={3} style={{ color: colors.primary, marginTop: 0 }}>
          Xác minh email
        </Typography.Title>
        {status === 'loading' && <Alert type="info" showIcon message="Đang xác minh…" />}
        {status === 'missing' && (
          <Alert type="warning" showIcon message="Thiếu token. Mở link trong email đăng ký." />
        )}
        {status === 'ok' && (
          <Result status="success" title="Xác minh thành công" subTitle="Đang chuyển về trang chủ…" />
        )}
        {status === 'error' && (
          <>
            <Alert type="error" showIcon message={error} style={{ marginBottom: 16 }} />
            <Link to="/login">
              <Button type="primary">Về đăng nhập</Button>
            </Link>
          </>
        )}
      </Card>
    </div>
  );
}
