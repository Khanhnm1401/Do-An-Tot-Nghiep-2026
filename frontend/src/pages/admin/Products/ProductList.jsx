import { useState } from 'react';
import {
  Alert,
  Button,
  Space,
  Switch,
  Table,
  Tag,
  Typography,
  message,
  Popconfirm,
} from 'antd';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminProductApi } from '../../../api/product.api';
import { formatCurrency } from '../../../utils/formatCurrency';

export default function ProductList() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['admin-products', page, pageSize],
    queryFn: async () => {
      const res = await adminProductApi.list({ page, limit: pageSize });
      // axiosClient đã unwrap → { success, data: { items, meta } }
      const payload = res?.data ?? res;
      const items = Array.isArray(payload?.items)
        ? payload.items
        : Array.isArray(payload)
          ? payload
          : [];
      const meta = payload?.meta || {
        total: items.length,
        page,
        limit: pageSize,
      };
      return { items, meta };
    },
  });

  const toggleActive = useMutation({
    mutationFn: (id) => adminProductApi.toggleActive(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-products'] });
      message.success('Đã cập nhật trạng thái');
    },
    onError: (e) => message.error(e.message),
  });

  const toggleFeatured = useMutation({
    mutationFn: (id) => adminProductApi.toggleFeatured(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-products'] });
      message.success('Đã cập nhật nổi bật');
    },
    onError: (e) => message.error(e.message),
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
      width: 72,
      render: (_, row) => (
        <img
          src={
            row.images?.[0]?.imageUrl ||
            'https://placehold.co/48x48/E8C7B8/8B6358?text=GS'
          }
          alt=""
          width={48}
          height={48}
          style={{ objectFit: 'cover', borderRadius: 8 }}
          onError={(e) => {
            e.currentTarget.src =
              'https://placehold.co/48x48/E8C7B8/8B6358?text=GS';
          }}
        />
      ),
    },
    { title: 'Tên', dataIndex: 'name' },
    { title: 'SKU', dataIndex: 'sku', width: 120 },
    {
      title: 'Giá',
      dataIndex: 'price',
      width: 120,
      render: (v) => formatCurrency(v),
    },
    { title: 'Tồn', dataIndex: 'stockQuantity', width: 80 },
    {
      title: 'Hiện',
      width: 80,
      render: (_, row) => (
        <Switch
          checked={row.isActive}
          onChange={() => toggleActive.mutate(row.id)}
        />
      ),
    },
    {
      title: 'Nổi bật',
      width: 90,
      render: (_, row) => (
        <Switch
          checked={row.isFeatured}
          onChange={() => toggleFeatured.mutate(row.id)}
        />
      ),
    },
    {
      title: 'Trạng thái kho',
      width: 120,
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
      width: 120,
      render: (_, row) => (
        <Space>
          <Link to={`/admin/products/${row.id}`}>Sửa</Link>
          <Link to={`/admin/ai-marketing?productId=${row.id}`}>AI</Link>
          <Popconfirm
            title="Xóa sản phẩm?"
            onConfirm={() => remove.mutate(row.id)}
          >
            <Button type="link" danger>
              Xóa
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const items = data?.items || [];
  const total = data?.meta?.total ?? items.length;

  return (
    <div>
      <Space
        style={{ width: '100%', justifyContent: 'space-between', marginBottom: 16 }}
      >
        <div>
          <Typography.Title level={3} style={{ margin: 0 }}>
            Sản phẩm
          </Typography.Title>
          {!isLoading && !isError && (
            <Typography.Text type="secondary">
              Tổng {total} sản phẩm
            </Typography.Text>
          )}
        </div>
        <Space>
          <Button onClick={() => refetch()} loading={isFetching}>
            Tải lại
          </Button>
          <Link to="/admin/products/new">
            <Button type="primary">Thêm sản phẩm</Button>
          </Link>
        </Space>
      </Space>

      {isError && (
        <Alert
          type="error"
          showIcon
          style={{ marginBottom: 16 }}
          message="Không tải được danh sách sản phẩm"
          description={error?.message || 'Kiểm tra đăng nhập admin và API backend.'}
          action={
            <Button size="small" onClick={() => refetch()}>
              Thử lại
            </Button>
          }
        />
      )}

      <Table
        rowKey="id"
        loading={isLoading || isFetching}
        columns={columns}
        dataSource={items}
        pagination={{
          current: page,
          pageSize,
          total,
          showSizeChanger: true,
          showTotal: (t) => `Tổng ${t} sản phẩm`,
          onChange: (p, ps) => {
            setPage(p);
            setPageSize(ps);
          },
        }}
        locale={{
          emptyText: isError
            ? 'Lỗi tải dữ liệu'
            : isLoading
              ? 'Đang tải…'
              : 'Chưa có sản phẩm',
        }}
      />
    </div>
  );
}
