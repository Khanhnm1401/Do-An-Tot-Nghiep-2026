import {
  Button,
  Form,
  Input,
  InputNumber,
  Select,
  Switch,
  Card,
  Upload,
  Image,
  Space,
  message,
  Spin,
} from 'antd';
import { PlusOutlined, RobotOutlined } from '@ant-design/icons';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useState } from 'react';
import { adminProductApi } from '../../../api/product.api';
import { adminCategoryApi } from '../../../api/category.api';
import { uploadApi } from '../../../api/admin/upload.api';
import { adminBrandApi } from '../../../api/brand.api';

export default function ProductForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [fileList, setFileList] = useState([]);
  const [uploading, setUploading] = useState(false);

  const { data: categories } = useQuery({
    queryKey: ['admin-categories'],
    queryFn: async () => (await adminCategoryApi.list()).data,
  });

  const { data: brands } = useQuery({
    queryKey: ['admin-brands'],
    queryFn: async () => (await adminBrandApi.list()).data,
  });

  const { isLoading } = useQuery({
    queryKey: ['admin-product', id],
    enabled: isEdit,
    queryFn: async () => {
      const res = await adminProductApi.getById(id);
      const p = res.data;
      form.setFieldsValue({ ...p });
      setFileList(
        (p.images || []).map((img, idx) => ({
          uid: String(img.id || idx),
          name: `image-${idx}`,
          status: 'done',
          url: img.imageUrl,
        })),
      );
      return p;
    },
  });

  const save = useMutation({
    mutationFn: (values) => {
      const imageUrls = fileList
        .map((f) => f.url || f.response?.url)
        .filter(Boolean);
      const payload = { ...values, imageUrls, imageUrl: imageUrls[0] };
      return isEdit
        ? adminProductApi.update(id, payload)
        : adminProductApi.create(payload);
    },
    onSuccess: () => {
      message.success(isEdit ? 'Đã cập nhật' : 'Đã tạo sản phẩm');
      navigate('/admin/products');
    },
    onError: (e) => message.error(e.message),
  });

  const categoryOptions = (categories || []).map((c) => ({
    value: c.id,
    label: c.parent?.name ? `${c.parent.name} › ${c.name}` : c.name,
  }));

  const customUpload = async ({ file, onSuccess, onError }) => {
    try {
      setUploading(true);
      const res = await uploadApi.files(file);
      const url = res.data.url || res.data.urls?.[0];
      onSuccess({ url });
      message.success('Upload thành công');
    } catch (e) {
      onError(e);
      message.error(e.message || 'Upload thất bại');
    } finally {
      setUploading(false);
    }
  };

  if (isEdit && isLoading) return <Spin />;

  return (
    <Card
      title={isEdit ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}
      extra={
        isEdit ? (
          <Link to={`/admin/ai-marketing?productId=${id}`}>
            <Button type="primary" icon={<RobotOutlined />}>
              AI Marketing
            </Button>
          </Link>
        ) : null
      }
    >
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
        <Form.Item
          name="costPrice"
          label="Giá nhập (giá vốn)"
          extra="Chi phí nhập 1 SP — chỉ admin thấy, dùng tính lãi = giá bán − giá nhập"
          rules={[{ required: true, message: 'Nhập giá nhập' }]}
        >
          <InputNumber style={{ width: '100%' }} min={0} addonAfter="đ" />
        </Form.Item>
        <Form.Item
          name="price"
          label="Giá bán"
          extra="Giá khách thanh toán trên website"
          rules={[{ required: true }]}
        >
          <InputNumber style={{ width: '100%' }} min={0} addonAfter="đ" />
        </Form.Item>
        <Form.Item
          name="originalPrice"
          label="Giá niêm yết (gạch ngang)"
          extra="Để trống hoặc = giá bán nếu không khuyến mãi. Hiển thị giá cũ bị gạch trên web."
        >
          <InputNumber style={{ width: '100%' }} min={0} addonAfter="đ" />
        </Form.Item>
        <Form.Item
          name="stockQuantity"
          label="Tồn kho"
          extra="Đổi tồn sẽ ghi lịch sử điều chỉnh kho (Stock movements)."
        >
          <InputNumber style={{ width: '100%' }} min={0} precision={0} />
        </Form.Item>

        <Form.Item label="Ảnh sản phẩm (upload hoặc dán URL)">
          <Upload
            listType="picture-card"
            fileList={fileList}
            customRequest={customUpload}
            multiple
            accept="image/*"
            onChange={({ fileList: next }) => {
              setFileList(
                next.map((f) => ({
                  ...f,
                  url: f.url || f.response?.url,
                })),
              );
            }}
            onPreview={(file) => window.open(file.url || file.thumbUrl, '_blank')}
          >
            {fileList.length >= 8 ? null : (
              <div>
                <PlusOutlined />
                <div style={{ marginTop: 8 }}>{uploading ? 'Đang tải...' : 'Upload'}</div>
              </div>
            )}
          </Upload>
          <Space.Compact style={{ width: '100%', maxWidth: 480, marginTop: 8 }}>
            <Input
              id="manual-image-url"
              placeholder="Hoặc dán URL ảnh rồi Enter"
              onPressEnter={(e) => {
                const url = e.target.value.trim();
                if (!url) return;
                setFileList((prev) => [
                  ...prev,
                  {
                    uid: `url-${Date.now()}`,
                    name: 'url',
                    status: 'done',
                    url,
                  },
                ]);
                e.target.value = '';
              }}
            />
          </Space.Compact>
          {fileList[0]?.url && (
            <div style={{ marginTop: 8 }}>
              <Image src={fileList[0].url} width={80} style={{ borderRadius: 8 }} />
              <span style={{ marginLeft: 8, color: '#888' }}>Ảnh đầu = ảnh chính</span>
            </div>
          )}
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
