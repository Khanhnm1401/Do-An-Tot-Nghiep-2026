import { useState } from 'react';
import {
  Alert,
  Button,
  Modal,
  Segmented,
  Space,
  Switch,
  Table,
  Tag,
  Typography,
  message,
} from 'antd';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminProductApi } from '../../../api/product.api';
import { formatCurrency } from '../../../utils/formatCurrency';
import { mainProductImage, onMediaError } from '../../../utils/mediaUrl';

export default function ProductList() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [view, setView] = useState('active'); // active | deleted
  const [confirmAction, setConfirmAction] = useState(null); // { type: 'delete' | 'restore', row }

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['admin-products', page, pageSize, view],
    queryFn: async () => {
      const res = await adminProductApi.list({
        page,
        limit: pageSize,
        ...(view === 'deleted' ? { deleted: '1' } : {}),
      });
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
      message.success('Đã chuyển vào mục đã xóa');
      setConfirmAction(null);
    },
    onError: (e) => message.error(e.message),
  });

  const restore = useMutation({
    mutationFn: (id) => adminProductApi.restore(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-products'] });
      message.success('Đã khôi phục sản phẩm');
      setConfirmAction(null);
    },
    onError: (e) => message.error(e.message),
  });

  const activeColumns = [
    {
      title: 'Ảnh',
      width: 72,
      render: (_, row) => (
        <img
          src={mainProductImage(row)}
          alt=""
          width={48}
          height={48}
          style={{ objectFit: 'cover', borderRadius: 8 }}
          onError={onMediaError}
        />
      ),
    },
    { title: 'Tên', dataIndex: 'name' },
    { title: 'SKU', dataIndex: 'sku', width: 120 },
    {
      title: 'Giá nhập',
      dataIndex: 'costPrice',
      width: 110,
      render: (v) => formatCurrency(v || 0),
    },
    {
      title: 'Giá bán',
      dataIndex: 'price',
      width: 110,
      render: (v) => formatCurrency(v),
    },
    {
      title: 'Lãi / SP',
      width: 120,
      render: (_, row) => {
        const cost = Number(row.costPrice || 0);
        const price = Number(row.price || 0);
        const profit = price - cost;
        const pct = price > 0 ? Math.round((profit / price) * 100) : 0;
        return (
          <span>
            {formatCurrency(profit)}
            <Typography.Text type="secondary" style={{ display: 'block', fontSize: 12 }}>
              ~{pct}%
            </Typography.Text>
          </span>
        );
      },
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
      width: 160,
      render: (_, row) => (
        <Space>
          <Link to={`/admin/products/${row.id}`}>Sửa</Link>
          <Link to={`/admin/ai-marketing?productId=${row.id}`}>AI</Link>
          <Button
            type="link"
            danger
            onClick={() => setConfirmAction({ type: 'delete', row })}
          >
            Xóa
          </Button>
        </Space>
      ),
    },
  ];

  const deletedColumns = [
    {
      title: 'Ảnh',
      width: 72,
      render: (_, row) => (
        <img
          src={mainProductImage(row)}
          alt=""
          width={48}
          height={48}
          style={{ objectFit: 'cover', borderRadius: 8 }}
          onError={onMediaError}
        />
      ),
    },
    { title: 'Tên', dataIndex: 'name' },
    { title: 'SKU', dataIndex: 'sku', width: 120 },
    {
      title: 'Giá nhập',
      dataIndex: 'costPrice',
      width: 110,
      render: (v) => formatCurrency(v || 0),
    },
    {
      title: 'Giá bán',
      dataIndex: 'price',
      width: 110,
      render: (v) => formatCurrency(v),
    },
    { title: 'Tồn', dataIndex: 'stockQuantity', width: 80 },
    {
      title: '',
      width: 140,
      render: (_, row) => (
        <Button
          type="primary"
          size="small"
          onClick={() => setConfirmAction({ type: 'restore', row })}
        >
          Khôi phục
        </Button>
      ),
    },
  ];

  const items = data?.items || [];
  const total = data?.meta?.total ?? items.length;

  return (
    <div>
      <Space
        style={{ width: '100%', justifyContent: 'space-between', marginBottom: 16 }}
        wrap
      >
        <div>
          <Typography.Title level={3} style={{ margin: 0 }}>
            Sản phẩm
          </Typography.Title>
          {!isLoading && !isError && (
            <Typography.Text type="secondary">
              {view === 'deleted' ? `Đã xóa: ${total}` : `Tổng ${total} sản phẩm`}
            </Typography.Text>
          )}
        </div>
        <Space wrap>
          <Segmented
            value={view}
            onChange={(v) => {
              setView(v);
              setPage(1);
            }}
            options={[
              { label: 'Đang bán', value: 'active' },
              { label: 'Đã xóa', value: 'deleted' },
            ]}
          />
          <Button onClick={() => refetch()} loading={isFetching}>
            Tải lại
          </Button>
          {view === 'active' && (
            <Link to="/admin/products/new">
              <Button type="primary">Thêm sản phẩm</Button>
            </Link>
          )}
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
        columns={view === 'deleted' ? deletedColumns : activeColumns}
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
              : view === 'deleted'
                ? 'Không có sản phẩm đã xóa'
                : 'Chưa có sản phẩm',
        }}
      />
      <Modal
        title={
          confirmAction?.type === 'restore'
            ? 'Xác nhận khôi phục sản phẩm'
            : 'Xác nhận xóa sản phẩm'
        }
        open={Boolean(confirmAction)}
        onCancel={() => setConfirmAction(null)}
        onOk={() => {
          if (!confirmAction?.row) return;
          if (confirmAction.type === 'restore') restore.mutate(confirmAction.row.id);
          else remove.mutate(confirmAction.row.id);
        }}
        okText={confirmAction?.type === 'restore' ? 'Khôi phục' : 'Xóa sản phẩm'}
        cancelText="Hủy"
        okButtonProps={confirmAction?.type === 'delete' ? { danger: true } : undefined}
        confirmLoading={remove.isPending || restore.isPending}
      >
        <Typography.Paragraph style={{ marginBottom: 0 }}>
          {confirmAction?.type === 'restore' ? (
            <>
              Bạn có muốn khôi phục sản phẩm{' '}
              <strong>{confirmAction?.row?.name}</strong> trở lại danh sách đang bán?
            </>
          ) : (
            <>
              Bạn có chắc muốn xóa sản phẩm{' '}
              <strong>{confirmAction?.row?.name}</strong>? Sản phẩm sẽ được chuyển vào mục
              Đã xóa và có thể khôi phục sau.
            </>
          )}
        </Typography.Paragraph>
      </Modal>
    </div>
  );
}
