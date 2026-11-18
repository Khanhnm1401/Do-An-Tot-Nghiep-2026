import { Alert, Button, Card, Form, Input, Typography, message } from 'antd';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useState } from 'react';
import { authApi } from '../../../api/auth.api';
import { colors } from '../../../theme/tokens';
import { passwordRules } from '../../../constants/password';

export default function ResetPasswordPage() {
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const onFinish = async (values) => {
    if (!token) {
      message.error('Thiếu token trong đường dẫn');
      return;
    }
    setLoading(true);
    try {
      await authApi.resetPassword({ token, password: values.password });
      message.success('Đã đổi mật khẩu');
      navigate('/login');
    } catch (e) {
      message.error(e.message);
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <div style={{ maxWidth: 420, margin: '40px auto' }}>
        <Alert
          type="error"
          showIcon
          message="Link không hợp lệ"
          description={
            <>
              Thiếu token. Hãy dùng link trong email hoặc{' '}
              <Link to="/forgot-password">yêu cầu lại</Link>.
            </>
          }
        />
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 420, margin: '40px auto' }}>
      <Card>
        <Typography.Title
          level={3}
          style={{ color: colors.dustyDeep, fontFamily: 'Cormorant Garamond, serif' }}
        >
          Đặt lại mật khẩu
        </Typography.Title>
        <Form layout="vertical" onFinish={onFinish}>
          <Form.Item
            name="password"
            label="Mật khẩu mới"
            rules={passwordRules}
          >
            <Input.Password />
          </Form.Item>
          <Form.Item
            name="confirm"
            label="Nhập lại mật khẩu"
            dependencies={['password']}
            rules={[
              { required: true, message: 'Nhập lại mật khẩu' },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('password') === value) return Promise.resolve();
                  return Promise.reject(new Error('Mật khẩu không khớp'));
                },
              }),
            ]}
          >
            <Input.Password />
          </Form.Item>
          <Button type="primary" htmlType="submit" block loading={loading}>
            Lưu mật khẩu mới
          </Button>
        </Form>
        <div style={{ marginTop: 16 }}>
          <Link to="/login">← Đăng nhập</Link>
        </div>
      </Card>
    </div>
  );
}
