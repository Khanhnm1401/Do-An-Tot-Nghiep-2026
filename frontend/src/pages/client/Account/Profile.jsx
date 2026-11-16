import { useEffect, useState } from 'react';
import {
  Alert,
  Button,
  Card,
  Descriptions,
  Divider,
  Form,
  Input,
  Typography,
  message,
} from 'antd';
import { authApi } from '../../../api/auth.api';
import { useAuthStore } from '../../../stores/authStore';

export default function ProfilePage() {
  const user = useAuthStore((s) => s.user);
  const setSession = useAuthStore((s) => s.setSession);
  const token = useAuthStore((s) => s.token);
  const [hasPassword, setHasPassword] = useState(true);
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await authApi.me();
        if (cancelled) return;
        setHasPassword(Boolean(res.data.hasPassword));
        if (res.data && token) setSession(res.data, token);
      } catch {
        /* giữ state hiện tại */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [setSession, token]);

  const onChangePassword = async (values) => {
    setLoading(true);
    try {
      const res = await authApi.changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      message.success(res.data?.message || 'Đã đổi mật khẩu');
      setHasPassword(true);
      form.resetFields();
    } catch (e) {
      message.error(e.message || 'Đổi mật khẩu thất bại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <Typography.Title level={3}>Tài khoản</Typography.Title>
      <Descriptions bordered column={1} style={{ marginBottom: 24 }}>
        <Descriptions.Item label="Họ tên">{user?.fullName}</Descriptions.Item>
        <Descriptions.Item label="Email">{user?.email}</Descriptions.Item>
        <Descriptions.Item label="SĐT">{user?.phone || '—'}</Descriptions.Item>
        <Descriptions.Item label="Vai trò">{user?.role}</Descriptions.Item>
        <Descriptions.Item label="Đăng nhập">
          {hasPassword ? 'Email/mật khẩu' : 'Google (chưa đặt mật khẩu)'}
          {user?.emailVerified === false ? ' · Email chưa xác minh' : ''}
        </Descriptions.Item>
      </Descriptions>

      <Divider />
      <Typography.Title level={4} style={{ marginTop: 0 }}>
        {hasPassword ? 'Đổi mật khẩu' : 'Đặt mật khẩu'}
      </Typography.Title>
      {!hasPassword && (
        <Alert
          type="info"
          showIcon
          style={{ marginBottom: 16 }}
          message="Tài khoản Google chưa có mật khẩu. Đặt mật khẩu để đăng nhập bằng email khi cần."
        />
      )}
      <Form
        form={form}
        layout="vertical"
        onFinish={onChangePassword}
        style={{ maxWidth: 420 }}
      >
        {hasPassword && (
          <Form.Item
            name="currentPassword"
            label="Mật khẩu hiện tại"
            rules={[{ required: true, message: 'Nhập mật khẩu hiện tại' }]}
          >
            <Input.Password autoComplete="current-password" />
          </Form.Item>
        )}
        <Form.Item
          name="newPassword"
          label="Mật khẩu mới"
          rules={[
            { required: true, message: 'Nhập mật khẩu mới' },
            { min: 6, message: 'Tối thiểu 6 ký tự' },
          ]}
        >
          <Input.Password autoComplete="new-password" />
        </Form.Item>
        <Form.Item
          name="confirmPassword"
          label="Xác nhận mật khẩu mới"
          dependencies={['newPassword']}
          rules={[
            { required: true, message: 'Nhập lại mật khẩu mới' },
            ({ getFieldValue }) => ({
              validator(_, value) {
                if (!value || getFieldValue('newPassword') === value) {
                  return Promise.resolve();
                }
                return Promise.reject(new Error('Mật khẩu xác nhận không khớp'));
              },
            }),
          ]}
        >
          <Input.Password autoComplete="new-password" />
        </Form.Item>
        <Button type="primary" htmlType="submit" loading={loading}>
          {hasPassword ? 'Đổi mật khẩu' : 'Đặt mật khẩu'}
        </Button>
      </Form>
    </Card>
  );
}
