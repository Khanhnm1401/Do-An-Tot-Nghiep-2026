import { useEffect, useState } from 'react';
import {
  Alert,
  Button,
  Card,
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
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [loadingPassword, setLoadingPassword] = useState(false);
  const [profileForm] = Form.useForm();
  const [passwordForm] = Form.useForm();

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await authApi.me();
        if (cancelled) return;
        setHasPassword(Boolean(res.data.hasPassword));
        if (res.data && token) setSession(res.data, token);
        profileForm.setFieldsValue({
          fullName: res.data.fullName,
          phone: res.data.phone || '',
          email: res.data.email,
        });
      } catch {
        profileForm.setFieldsValue({
          fullName: user?.fullName,
          phone: user?.phone || '',
          email: user?.email,
        });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [setSession, token, profileForm, user?.fullName, user?.phone, user?.email]);

  const onUpdateProfile = async (values) => {
    setLoadingProfile(true);
    try {
      const res = await authApi.updateProfile({
        fullName: values.fullName,
        phone: values.phone || '',
      });
      if (token) setSession({ ...user, ...res.data }, token);
      message.success('Đã cập nhật hồ sơ');
    } catch (e) {
      message.error(e.message || 'Cập nhật thất bại');
    } finally {
      setLoadingProfile(false);
    }
  };

  const onChangePassword = async (values) => {
    setLoadingPassword(true);
    try {
      const res = await authApi.changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      message.success(res.data?.message || 'Đã đổi mật khẩu');
      setHasPassword(true);
      passwordForm.resetFields();
    } catch (e) {
      message.error(e.message || 'Đổi mật khẩu thất bại');
    } finally {
      setLoadingPassword(false);
    }
  };

  return (
    <Card>
      <Typography.Title level={3}>Tài khoản</Typography.Title>

      <Typography.Title level={4} style={{ marginTop: 0 }}>
        Thông tin cá nhân
      </Typography.Title>
      <Form
        form={profileForm}
        layout="vertical"
        onFinish={onUpdateProfile}
        style={{ maxWidth: 420, marginBottom: 8 }}
        initialValues={{
          fullName: user?.fullName,
          phone: user?.phone || '',
          email: user?.email,
        }}
      >
        <Form.Item
          name="fullName"
          label="Họ tên"
          rules={[{ required: true, message: 'Nhập họ tên' }, { min: 2 }]}
        >
          <Input />
        </Form.Item>
        <Form.Item name="email" label="Email">
          <Input disabled />
        </Form.Item>
        <Form.Item
          name="phone"
          label="Số điện thoại"
          rules={[
            {
              validator(_, value) {
                if (!value || String(value).trim() === '') return Promise.resolve();
                if (String(value).trim().length < 9) {
                  return Promise.reject(new Error('Số điện thoại không hợp lệ'));
                }
                return Promise.resolve();
              },
            },
          ]}
        >
          <Input placeholder="090..." />
        </Form.Item>
        <Form.Item label="Vai trò">
          <Input value={user?.role === 'admin' ? 'Quản trị viên' : 'Khách hàng'} disabled />
        </Form.Item>
        <Button type="primary" htmlType="submit" loading={loadingProfile}>
          Lưu thông tin
        </Button>
      </Form>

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
        form={passwordForm}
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
        <Button type="primary" htmlType="submit" loading={loadingPassword}>
          {hasPassword ? 'Đổi mật khẩu' : 'Đặt mật khẩu'}
        </Button>
      </Form>
    </Card>
  );
}
