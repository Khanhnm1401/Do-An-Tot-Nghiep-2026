import { Alert, Card, Typography } from 'antd';

export default function OrdersPage() {
  return (
    <Card>
      <Typography.Title level={3}>Đơn hàng của tôi</Typography.Title>
      <Alert type="info" message="Module đơn hàng sẽ được triển khai ở giai đoạn tiếp theo." />
    </Card>
  );
}
