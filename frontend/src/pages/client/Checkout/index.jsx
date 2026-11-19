import {
  Alert,
  Button,
  Card,
  Col,
  Form,
  Input,
  Radio,
  Row,
  Select,
  Space,
  Typography,
  message,
} from 'antd';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { useEffect, useMemo, useState } from 'react';
import { addressApi } from '../../../api/address.api';
import { orderApi } from '../../../api/order.api';
import { voucherApi } from '../../../api/voucher.api';
import { useCartStore } from '../../../stores/cartStore';
import { useAuthStore } from '../../../stores/authStore';
import { formatCurrency } from '../../../utils/formatCurrency';
import axiosClient from '../../../api/axiosClient';

export default function CheckoutPage() {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const items = useCartStore((s) => s.items);
  const fetchCart = useCartStore((s) => s.fetchCart);
  const setServerItems = useCartStore((s) => s.setServerItems);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [voucherCode, setVoucherCode] = useState('');
  const [appliedVoucher, setAppliedVoucher] = useState(null);

  const { data: addresses = [] } = useQuery({
    queryKey: ['addresses'],
    queryFn: async () => (await addressApi.list()).data,
  });

  const { data: settings } = useQuery({
    queryKey: ['settings-public'],
    queryFn: async () => (await axiosClient.get('/settings/public')).data,
  });

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  useEffect(() => {
    const def = addresses.find((a) => a.isDefault) || addresses[0];
    if (def) {
      setSelectedAddressId(def.id);
      form.setFieldsValue({
        receiverName: def.receiverName,
        phone: def.phone,
        address: `${def.street}, ${def.ward}, ${def.district}, ${def.province}`,
      });
    }
  }, [addresses, form]);

  const subtotal = useMemo(
    () => items.reduce((s, i) => s + Number(i.product.price) * i.quantity, 0),
    [items],
  );
  const shippingFeeBase = Number(settings?.shipping_fee ?? 30000);
  const freeThreshold = Number(settings?.free_shipping_threshold ?? 500000);
  const shippingFee = subtotal >= freeThreshold ? 0 : shippingFeeBase;
  const discount = appliedVoucher?.discount || 0;
  const total = Math.max(0, subtotal + shippingFee - discount);

  const applyVoucher = useMutation({
    mutationFn: () => voucherApi.apply(voucherCode, subtotal),
    onSuccess: (res) => {
      setAppliedVoucher(res.data);
      message.success(`Áp dụng mã ${res.data.code}: -${formatCurrency(res.data.discount)}`);
    },
    onError: (e) => {
      setAppliedVoucher(null);
      message.error(e.message);
    },
  });

  const createOrder = useMutation({
    mutationFn: (values) =>
      orderApi.create({
        ...values,
        voucherCode: appliedVoucher?.code || undefined,
      }),
    onSuccess: (res) => {
      setServerItems([]);
      message.success('Đặt hàng thành công');
      navigate(`/order-success/${res.data.code}`);
    },
    onError: (e) => message.error(e.message),
  });

  const user = useAuthStore((s) => s.user);

  if (user?.role === 'admin') {
    return (
      <Alert
        type="error"
        showIcon
        message="Tài khoản quản trị không được đặt hàng"
        description={
          <span>
            Checkout chỉ dành cho khách. Đăng xuất và dùng <strong>customer@shop.com / 123456</strong>,
            hoặc <Link to="/admin">về trang Admin</Link>.
          </span>
        }
      />
    );
  }

  if (!items.length) {
    return (
      <Alert
        type="info"
        showIcon
        title="Giỏ hàng trống"
        description={
          <span>
            <Link to="/">Tiếp tục mua sắm</Link>
          </span>
        }
      />
    );
  }

  return (
    <Row gutter={[24, 24]}>
      <Col xs={24} md={14}>
        <Card title="Thông tin nhận hàng">
          {addresses.length > 0 && (
            <Form.Item label="Chọn địa chỉ đã lưu">
              <Select
                value={selectedAddressId}
                style={{ width: '100%', marginBottom: 16 }}
                options={addresses.map((a) => ({
                  value: a.id,
                  label: `${a.receiverName} – ${a.street}, ${a.ward}, ${a.district}`,
                }))}
                onChange={(id) => {
                  const a = addresses.find((x) => x.id === id);
                  setSelectedAddressId(id);
                  if (a) {
                    form.setFieldsValue({
                      receiverName: a.receiverName,
                      phone: a.phone,
                      address: `${a.street}, ${a.ward}, ${a.district}, ${a.province}`,
                    });
                  }
                }}
              />
            </Form.Item>
          )}
          <Form
            form={form}
            layout="vertical"
            initialValues={{ paymentMethod: 'cod' }}
            onFinish={(values) => createOrder.mutate(values)}
          >
            <Form.Item name="receiverName" label="Họ tên người nhận" rules={[{ required: true }]}>
              <Input />
            </Form.Item>
            <Form.Item name="phone" label="Số điện thoại" rules={[{ required: true, min: 9 }]}>
              <Input />
            </Form.Item>
            <Form.Item name="address" label="Địa chỉ giao hàng" rules={[{ required: true, min: 5 }]}>
              <Input.TextArea rows={2} />
            </Form.Item>
            <Form.Item name="note" label="Ghi chú">
              <Input.TextArea rows={2} />
            </Form.Item>
            <Form.Item name="paymentMethod" label="Phương thức thanh toán" rules={[{ required: true }]}>
              <Radio.Group>
                <Space orientation="vertical">
                  <Radio value="cod">COD – Thanh toán khi nhận hàng</Radio>
                  <Radio value="bank_transfer">Chuyển khoản trước (hiện mã QR)</Radio>
                </Space>
              </Radio.Group>
            </Form.Item>
            <Button type="primary" htmlType="submit" size="large" block loading={createOrder.isPending}>
              Đặt hàng · {formatCurrency(total)}
            </Button>
          </Form>
        </Card>
      </Col>
      <Col xs={24} md={10}>
        <Card title="Đơn hàng">
          {items.map((i) => (
            <div
              key={i.product.id}
              style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}
            >
              <div>
                <div>{i.product.name}</div>
                <Typography.Text type="secondary">x{i.quantity}</Typography.Text>
              </div>
              <strong>{formatCurrency(i.product.price * i.quantity)}</strong>
            </div>
          ))}
          <Space.Compact style={{ width: '100%', marginTop: 8, marginBottom: 12 }}>
            <Input
              placeholder="Mã giảm giá"
              value={voucherCode}
              onChange={(e) => {
                setVoucherCode(e.target.value.toUpperCase());
                setAppliedVoucher(null);
              }}
            />
            <Button
              loading={applyVoucher.isPending}
              onClick={() => applyVoucher.mutate()}
              disabled={!voucherCode.trim()}
            >
              Áp dụng
            </Button>
          </Space.Compact>
          <div style={{ borderTop: '1px solid #eee', paddingTop: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Tạm tính</span>
              <span>{formatCurrency(subtotal)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
              <span>Phí vận chuyển</span>
              <span>{shippingFee === 0 ? 'Miễn phí' : formatCurrency(shippingFee)}</span>
            </div>
            {discount > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
                <span>Giảm giá ({appliedVoucher.code})</span>
                <span style={{ color: '#c0392b' }}>-{formatCurrency(discount)}</span>
              </div>
            )}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginTop: 12,
                fontSize: 18,
                fontWeight: 700,
              }}
            >
              <span>Tổng cộng</span>
              <span style={{ color: '#2F6B4F' }}>{formatCurrency(total)}</span>
            </div>
          </div>
        </Card>
      </Col>
    </Row>
  );
}
