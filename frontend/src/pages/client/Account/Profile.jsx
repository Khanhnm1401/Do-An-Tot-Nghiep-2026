import { Card, Descriptions, Typography } from 'antd';
import { useAuthStore } from '../../../stores/authStore';

export default function ProfilePage() {
  const user = useAuthStore((s) => s.user);
  return (
    <Card>
      <Typography.Title level={3}>Tài khoản</Typography.Title>
      <Descriptions bordered column={1}>
        <Descriptions.Item label="Họ tên">{user?.fullName}</Descriptions.Item>
        <Descriptions.Item label="Email">{user?.email}</Descriptions.Item>
        <Descriptions.Item label="SĐT">{user?.phone || '—'}</Descriptions.Item>
        <Descriptions.Item label="Vai trò">{user?.role}</Descriptions.Item>
      </Descriptions>
    </Card>
  );
}
