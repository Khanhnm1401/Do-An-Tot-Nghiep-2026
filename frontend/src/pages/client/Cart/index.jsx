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
          onChange={(v) => updateQty(row.product.id, v)}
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
        <Button danger type="link" onClick={() => removeItem(row.product.id)}>
          Xóa
        </Button>
      ),
    },
  ];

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
          style={{ maxWidth: 320, marginLeft: 'auto' }}
          onClick={() => {
            if (!user) {
              message.info('Vui lòng đăng nhập để thanh toán');
              navigate('/login', { state: { from: '/checkout' } });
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
