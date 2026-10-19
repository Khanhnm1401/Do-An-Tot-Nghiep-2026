import { Select, Table, Tag, Typography } from 'antd';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { stockApi } from '../../../api/admin/stock.api';
import { adminProductApi } from '../../../api/product.api';

const TYPE_COLOR = {
  import: 'green',
  export: 'red',
  adjust: 'blue',
  return: 'purple',
};

const TYPE_LABEL = {
  import: 'Nhập',
  export: 'Xuất',
  adjust: 'Điều chỉnh',
  return: 'Hoàn kho',
};

export default function MovementsPage() {
  const [productId, setProductId] = useState();

  const { data: products } = useQuery({
    queryKey: ['admin-products-options'],
    queryFn: async () => (await adminProductApi.list({ limit: 100 })).data.items,
  });

  const { data, isLoading } = useQuery({
    queryKey: ['stock-movements', productId],
    queryFn: async () =>
      (await stockApi.movements({ productId, limit: 50 })).data,
  });

  return (
    <div>
      <Typography.Title level={3}>Lịch sử kho</Typography.Title>
      <Select
        allowClear
        placeholder="Lọc theo sản phẩm"
        style={{ width: 360, marginBottom: 16 }}
        value={productId}
        onChange={setProductId}
        options={(products || []).map((p) => ({ value: p.id, label: p.name }))}
      />
      <Table
        rowKey="id"
        loading={isLoading}
        dataSource={data?.items || []}
        columns={[
          {
            title: 'Thời gian',
            dataIndex: 'createdAt',
            render: (v) => new Date(v).toLocaleString('vi-VN'),
          },
          {
            title: 'Sản phẩm',
            dataIndex: ['product', 'name'],
          },
          {
            title: 'Loại',
            dataIndex: 'type',
            render: (v) => <Tag color={TYPE_COLOR[v]}>{TYPE_LABEL[v] || v}</Tag>,
          },
          {
            title: 'Thay đổi',
            dataIndex: 'quantityChange',
            render: (v) => (v > 0 ? `+${v}` : v),
          },
          { title: 'Tồn sau', dataIndex: 'stockAfter' },
          { title: 'Ghi chú', dataIndex: 'note' },
        ]}
      />
    </div>
  );
}
