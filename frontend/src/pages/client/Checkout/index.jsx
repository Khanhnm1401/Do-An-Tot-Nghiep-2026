import { Alert, Card, Typography } from 'antd';
import { Link } from 'react-router-dom';

export default function CheckoutPage() {
  return (
    <Card>
      <Typography.Title level={3}>Thanh toán</Typography.Title>
      <Alert
        type="warning"
        showIcon
        message="Phần đặt hàng COD / chuyển khoản sẽ được làm ở giai đoạn tiếp theo."
        description={
          <span>
            Hiện tại bạn đã có giỏ hàng. Xem <Link to="/cart">giỏ hàng</Link> hoặc quay lại{' '}
            <Link to="/">trang chủ</Link>.
          </span>
        }
      />
    </Card>
  );
}
