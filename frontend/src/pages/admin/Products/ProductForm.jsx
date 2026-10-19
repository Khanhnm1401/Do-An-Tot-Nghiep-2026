import { Button, Form, Input, InputNumber, Select, Switch, Card, message, Spin } from 'antd';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router-dom';
import { adminProductApi } from '../../../api/product.api';
import { adminCategoryApi } from '../../../api/category.api';
import axiosClient from '../../../api/axiosClient';

export default function ProductForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [form] = Form.useForm();

  const { data: categories } = useQuery({
    queryKey: ['admin-categories'],
    queryFn: async () => (await adminCategoryApi.list()).data,
  });

  const { data: brands } = useQuery({
    queryKey: ['brands'],
    queryFn: async () => (await axiosClient.get('/brands')).data,
  });

  const { isLoading } = useQuery({
    queryKey: ['admin-product', id],
    enabled: isEdit,
    queryFn: async () => {
      const res = await adminProductApi.getById(id);
      const p = res.data;
      form.setFieldsValue({
        ...p,
        imageUrl: p.images?.[0]?.imageUrl,
      });
      return p;
    },
  });

  const save = useMutation({
    mutationFn: (values) =>
      isEdit ? adminProductApi.update(id, values) : adminProductApi.create(values),
    onSuccess: () => {
      message.success(isEdit ? 'Đã cập nhật' : 'Đã tạo sản phẩm');
      navigate('/admin/products');
    },
    onError: (e) => message.error(e.message),
  });

  const categoryOptions = (categories || [])
    .filter((c) => c.parentId)
    .map((c) => ({ value: c.id, label: c.name }));

  if (isEdit && isLoading) return <Spin />;

  return (
    <Card title={isEdit ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}>
      <Form
        form={form}
        layout="vertical"
        onFinish={(values) => save.mutate(values)}
        initialValues={{ isActive: true, isFeatured: false, stockQuantity: 0 }}
      >
        <Form.Item name="name" label="Tên sản phẩm" rules={[{ required: true }]}>
          <Input />
        </Form.Item>
        <Form.Item name="sku" label="SKU">
          <Input placeholder="Để trống sẽ tự sinh" />
        </Form.Item>
        <Form.Item name="categoryId" label="Danh mục" rules={[{ required: true }]}>
          <Select options={categoryOptions} />
        </Form.Item>
        <Form.Item name="brandId" label="Thương hiệu">
          <Select
            allowClear
            options={(brands || []).map((b) => ({ value: b.id, label: b.name }))}
          />
        </Form.Item>
        <Form.Item name="price" label="Giá bán" rules={[{ required: true }]}>
          <InputNumber style={{ width: '100%' }} min={0} />
        </Form.Item>
        <Form.Item name="originalPrice" label="Giá gốc">
          <InputNumber style={{ width: '100%' }} min={0} />
        </Form.Item>
        <Form.Item name="costPrice" label="Giá vốn">
          <InputNumber style={{ width: '100%' }} min={0} />
        </Form.Item>
        <Form.Item name="stockQuantity" label="Tồn kho">
          <InputNumber style={{ width: '100%' }} min={0} />
        </Form.Item>
        <Form.Item name="imageUrl" label="URL ảnh">
          <Input placeholder="https://..." />
        </Form.Item>
        <Form.Item name="description" label="Mô tả">
          <Input.TextArea rows={3} />
        </Form.Item>
        <Form.Item name="ingredients" label="Thành phần">
          <Input.TextArea rows={2} />
        </Form.Item>
        <Form.Item name="uses" label="Công dụng">
          <Input.TextArea rows={2} />
        </Form.Item>
        <Form.Item name="skinType" label="Loại da">
          <Input />
        </Form.Item>
        <Form.Item name="isActive" label="Hiển thị" valuePropName="checked">
          <Switch />
        </Form.Item>
        <Form.Item name="isFeatured" label="Nổi bật" valuePropName="checked">
          <Switch />
        </Form.Item>
        <Button type="primary" htmlType="submit" loading={save.isPending}>
          Lưu
        </Button>
      </Form>
    </Card>
  );
}
