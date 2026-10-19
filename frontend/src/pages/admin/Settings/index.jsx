import { Button, Card, Form, Input, InputNumber, Switch, Typography, message, Spin } from 'antd';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { settingApi } from '../../../api/admin/setting.api';

export default function SettingsPage() {
  const [form] = Form.useForm();
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['admin-settings'],
    queryFn: async () => (await settingApi.getAll()).data,
  });

  useEffect(() => {
    if (!data) return;
    form.setFieldsValue({
      products_per_page: data.products_per_page,
      home_featured_limit: data.home_featured_limit,
      home_best_seller_limit: data.home_best_seller_limit,
      home_new_limit: data.home_new_limit,
      show_stock_quantity: data.show_stock_quantity,
      shipping_fee: data.shipping_fee,
      free_shipping_threshold: data.free_shipping_threshold,
      store_name: data.store_info?.name,
      store_hotline: data.store_info?.hotline,
      store_address: data.store_info?.address,
      store_email: data.store_info?.email,
      bank_id: data.bank_info?.bank_id,
      account_no: data.bank_info?.account_no,
      account_name: data.bank_info?.account_name,
    });
  }, [data, form]);

  const save = useMutation({
    mutationFn: (values) =>
      settingApi.update({
        products_per_page: values.products_per_page,
        home_featured_limit: values.home_featured_limit,
        home_best_seller_limit: values.home_best_seller_limit,
        home_new_limit: values.home_new_limit,
        show_stock_quantity: values.show_stock_quantity,
        shipping_fee: values.shipping_fee,
        free_shipping_threshold: values.free_shipping_threshold,
        store_info: {
          name: values.store_name,
          hotline: values.store_hotline,
          address: values.store_address,
          email: values.store_email,
        },
        bank_info: {
          bank_id: values.bank_id,
          account_no: values.account_no,
          account_name: values.account_name,
        },
      }),
    onSuccess: () => {
      message.success('Đã lưu cài đặt');
      qc.invalidateQueries({ queryKey: ['admin-settings'] });
      qc.invalidateQueries({ queryKey: ['settings-public'] });
    },
    onError: (e) => message.error(e.message),
  });

  if (isLoading) return <Spin />;

  return (
    <div>
      <Typography.Title level={3}>Cài đặt cửa hàng</Typography.Title>
      <Card>
        <Form form={form} layout="vertical" onFinish={(v) => save.mutate(v)}>
          <Typography.Title level={5}>Hiển thị</Typography.Title>
          <Form.Item name="products_per_page" label="Số sản phẩm mỗi trang">
            <InputNumber min={4} max={48} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="home_featured_limit" label="Số SP nổi bật trang chủ">
            <InputNumber min={0} max={24} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="home_best_seller_limit" label="Số SP bán chạy trang chủ">
            <InputNumber min={0} max={24} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="home_new_limit" label="Số SP mới trang chủ">
            <InputNumber min={0} max={24} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="show_stock_quantity" label="Hiện số lượng tồn" valuePropName="checked">
            <Switch />
          </Form.Item>

          <Typography.Title level={5}>Vận chuyển</Typography.Title>
          <Form.Item name="shipping_fee" label="Phí ship (đồng)">
            <InputNumber min={0} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="free_shipping_threshold" label="Miễn phí từ (đồng)">
            <InputNumber min={0} style={{ width: '100%' }} />
          </Form.Item>

          <Typography.Title level={5}>Thông tin cửa hàng</Typography.Title>
          <Form.Item name="store_name" label="Tên cửa hàng">
            <Input />
          </Form.Item>
          <Form.Item name="store_hotline" label="Hotline">
            <Input />
          </Form.Item>
          <Form.Item name="store_email" label="Email">
            <Input />
          </Form.Item>
          <Form.Item name="store_address" label="Địa chỉ">
            <Input />
          </Form.Item>

          <Typography.Title level={5}>Tài khoản ngân hàng (VietQR)</Typography.Title>
          <Form.Item name="bank_id" label="Mã ngân hàng (VD: MB, VCB)">
            <Input />
          </Form.Item>
          <Form.Item name="account_no" label="Số tài khoản">
            <Input />
          </Form.Item>
          <Form.Item name="account_name" label="Tên chủ tài khoản">
            <Input />
          </Form.Item>

          <Button type="primary" htmlType="submit" loading={save.isPending}>
            Lưu cài đặt
          </Button>
        </Form>
      </Card>
    </div>
  );
}
