import { Alert, Button, Card, Form, Input, Typography, message } from 'antd';
import { Link } from 'react-router-dom';
import { useState } from 'react';
import { authApi } from '../../../api/auth.api';
import { colors } from '../../../theme/tokens';

export default function ForgotPasswordPage() {
  const [loading, setLoading] = useState(false);
  const [doneMsg, setDoneMsg] = useState('');

  const onFinish = async (values) => {
    setLoading(true);
    try {
      const res = await authApi.forgotPassword(values);
      setDoneMsg(res.data?.message || 'Đã gửi yêu cầu.');
      message.success('Đã xử lý yêu cầu');
    } catch (e) {
      message.error(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 420, margin: '40px auto' }}>
      <Card>
        <Typography.Title
          level={3}
          style={{ color: colors.dustyDeep, fontFamily: 'Cormorant Garamond, serif' }}
        >
          Quên mật khẩu
        </Typography.Title>
        <Typography.Paragraph type="secondary">
          Nhập email đã đăng ký. Chúng tôi sẽ gửi link đặt lại mật khẩu (hiệu lực 30 phút).
        </Typography.Paragraph>

        {doneMsg ? (
          <Alert type="success" showIcon message={doneMsg} style={{ marginBottom: 16 }} />
        ) : null}

        <Form layout="vertical" onFinish={onFinish}>
          <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email' }]}>
            <Input placeholder="email@example.com" />
          </Form.Item>
          <Button type="primary" htmlType="submit" block loading={loading}>
            Gửi link đặt lại
          </Button>
        </Form>

        <div style={{ marginTop: 16 }}>
          <Link to="/login">← Quay lại đăng nhập</Link>
        </div>
      </Card>
    </div>
  );
}
