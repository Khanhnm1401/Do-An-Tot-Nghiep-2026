import { Button, Empty, InputNumber, Space, Table, Typography, message } from 'antd';
import { Link, useNavigate } from 'react-router-dom';
import { useCartStore } from '../../../stores/cartStore';
import { formatCurrency } from '../../../utils/formatCurrency';
import { useAuthStore } from '../../../stores/authStore';
import { mainProductImage, onMediaError } from '../../../utils/mediaUrl';

export default function CartPage() {
  const items = useCartStore((s) => s.items);
  const updateQty = useCartStore((s) => s.updateQty);
  const removeItem = useCartStore((s) => s.removeItem);
  const user = useAuthStore((s) => s.user);
  const navigate = useNavigate();

  const subtotal = items.reduce(
    (s, i) => s + Number(i.product.price) * i.quantity,
    0,
  );

  const columns = [
    {
      title: 'Sản phẩm',
      dataIndex: 'product',
      render: (p) => (
        <Space>
          <img
            src={mainProductImage(p)}
            alt=""
            width={56}
            height={56}
            onError={onMediaError}
            style={{ objectFit: 'cover', borderRadius: 8 }}
          />
          <Link to={`/product/${p.slug}`}>{p.name}</Link>
        </Space>
      ),
    },
    {
      title: 'Đơn giá',
      render: (_, row) => formatCurrency(row.product.price),
    },
    {
      title: 'Số lượng',
      render: (_, row) => (
        <InputNumber
          min={1}
          max={row.product.stockQuantity}
          value={row.quantity}
          onChange={async (v) => {
            try {
              await updateQty(row.product.id, v);
            } catch (e) {
              message.error(e.message || 'Không cập nhật được số lượng');
            }
          }}
        />
      ),
    },
    {
      title: 'Thành tiền',
      render: (_, row) => formatCurrency(row.product.price * row.quantity),
    },
    {
      title: '',
      render: (_, row) => (
        <Button
          danger
          type="link"
          onClick={async () => {
            try {
              await removeItem(row.product.id);
            } catch (e) {
              message.error(e.message || 'Không xóa được');
            }
          }}
        >
          Xóa
        </Button>
      ),
    },
  ];

  const overStock = items.some(
    (i) =>
      Number.isFinite(Number(i.product.stockQuantity)) &&
      i.quantity > Number(i.product.stockQuantity),
  );

  if (!items.length) {
    return (
      <Empty description="Giỏ hàng trống">
        <Link to="/">Tiếp tục mua sắm</Link>
      </Empty>
    );
  }

  return (
    <div>
      <Typography.Title level={3}>Giỏ hàng</Typography.Title>
      {overStock && (
        <Typography.Paragraph type="danger">
          Một số sản phẩm vượt tồn kho — hãy giảm số lượng trước khi thanh toán.
        </Typography.Paragraph>
      )}
      {user?.role === 'admin' && (
        <Typography.Paragraph type="warning">
          Tài khoản quản trị không được đặt hàng trên storefront. Đăng xuất và dùng customer@shop.com /
          123456 để demo khách.
        </Typography.Paragraph>
      )}
      <Table
        rowKey={(r) => r.product.id}
        columns={columns}
        dataSource={items}
        pagination={false}
        scroll={{ x: 640 }}
      />
      <div style={{ textAlign: 'right', marginTop: 24 }}>
        <Typography.Title level={4}>Tạm tính: {formatCurrency(subtotal)}</Typography.Title>
        <Button
          type="primary"
          size="large"
          block
          disabled={overStock || user?.role === 'admin'}
          style={{ maxWidth: 320, marginLeft: 'auto' }}
          onClick={() => {
            if (!user) {
              message.info('Vui lòng đăng nhập để thanh toán');
              navigate('/login', { state: { from: '/checkout' } });
              return;
            }
            if (user.role === 'admin') {
              message.error('Admin không được đặt hàng trên storefront');
              return;
            }
            navigate('/checkout');
          }}
        >
          Tiến hành thanh toán
        </Button>
      </div>
    </div>
  );
}
