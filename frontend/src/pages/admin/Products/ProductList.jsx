import { Button, Space, Switch, Table, Tag, Typography, message, Popconfirm } from 'antd';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminProductApi } from '../../../api/product.api';
import { formatCurrency } from '../../../utils/formatCurrency';

export default function ProductList() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ['admin-products'],
    queryFn: async () => (await adminProductApi.list({ limit: 50 })).data,
  });

  const toggleActive = useMutation({
    mutationFn: (id) => adminProductApi.toggleActive(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-products'] });
      message.success('Đã cập nhật trạng thái');
    },
  });

  const toggleFeatured = useMutation({
    mutationFn: (id) => adminProductApi.toggleFeatured(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-products'] });
      message.success('Đã cập nhật nổi bật');
    },
  });

  const remove = useMutation({
    mutationFn: (id) => adminProductApi.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-products'] });
      message.success('Đã xóa sản phẩm');
    },
    onError: (e) => message.error(e.message),
  });

  const columns = [
    {
      title: 'Ảnh',
      render: (_, row) => (
        <img
          src={row.images?.[0]?.imageUrl}
          alt=""
          width={48}
          height={48}
          style={{ objectFit: 'cover', borderRadius: 8 }}
        />
      ),
    },
    { title: 'Tên', dataIndex: 'name' },
    { title: 'SKU', dataIndex: 'sku' },
    { title: 'Giá', dataIndex: 'price', render: (v) => formatCurrency(v) },
    { title: 'Tồn', dataIndex: 'stockQuantity' },
    {
      title: 'Hiện',
      render: (_, row) => (
        <Switch checked={row.isActive} onChange={() => toggleActive.mutate(row.id)} />
      ),
    },
    {
      title: 'Nổi bật',
      render: (_, row) => (
        <Switch checked={row.isFeatured} onChange={() => toggleFeatured.mutate(row.id)} />
      ),
    },
    {
      title: 'Trạng thái kho',
      render: (_, row) =>
        row.stockQuantity <= 0 ? (
          <Tag color="red">Hết</Tag>
        ) : row.stockQuantity <= row.lowStockThreshold ? (
          <Tag color="orange">Sắp hết</Tag>
        ) : (
          <Tag color="green">OK</Tag>
        ),
    },
    {
      title: '',
      render: (_, row) => (
        <Space>
          <Link to={`/admin/products/${row.id}`}>Sửa</Link>
          <Popconfirm title="Xóa sản phẩm?" onConfirm={() => remove.mutate(row.id)}>
            <Button type="link" danger>
              Xóa
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Space style={{ width: '100%', justifyContent: 'space-between', marginBottom: 16 }}>
        <Typography.Title level={3} style={{ margin: 0 }}>
          Sản phẩm
        </Typography.Title>
        <Link to="/admin/products/new">
          <Button type="primary">Thêm sản phẩm</Button>
        </Link>
      </Space>
      <Table
        rowKey="id"
        loading={isLoading}
        columns={columns}
        dataSource={data?.items || []}
      />
    </div>
  );
}
