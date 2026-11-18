import {
  Input,
  Select,
  Space,
  Switch,
  Table,
  Tag,
  Typography,
  message,
} from 'antd';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { adminReviewApi } from '../../../api/admin/review.api';
import { adminProductApi } from '../../../api/product.api';
import StarRating from '../../../components/product/StarRating';
import dayjs from 'dayjs';

export default function AdminReviewsPage() {
  const qc = useQueryClient();
  const [q, setQ] = useState('');
  const [productId, setProductId] = useState();
  const [rating, setRating] = useState();
  const [hidden, setHidden] = useState();

  const { data: products } = useQuery({
    queryKey: ['admin-products-options'],
    queryFn: async () => (await adminProductApi.list({ limit: 200 })).data.items,
  });

  const { data, isLoading } = useQuery({
    queryKey: ['admin-reviews', q, productId, rating, hidden],
    queryFn: async () =>
      (
        await adminReviewApi.list({
          limit: 100,
          q: q || undefined,
          productId: productId || undefined,
          rating: rating || undefined,
          hidden: hidden === undefined ? undefined : String(hidden),
        })
      ).data,
  });

  const toggle = useMutation({
    mutationFn: (id) => adminReviewApi.toggleHidden(id),
    onSuccess: (res) => {
      message.success(res.data.isHidden ? 'Đã ẩn đánh giá' : 'Đã hiện đánh giá');
      qc.invalidateQueries({ queryKey: ['admin-reviews'] });
    },
    onError: (e) => message.error(e.message),
  });

  return (
    <div>
      <Typography.Title level={3}>Đánh giá sản phẩm</Typography.Title>
      <Space style={{ marginBottom: 16 }} wrap>
        <Input.Search
          placeholder="Từ khóa (nội dung / tên SP)"
          allowClear
          onSearch={setQ}
          style={{ width: 260 }}
        />
        <Select
          allowClear
          showSearch
          optionFilterProp="label"
          placeholder="Sản phẩm"
          style={{ width: 260 }}
          value={productId}
          onChange={setProductId}
          options={(products || []).map((p) => ({ value: p.id, label: p.name }))}
        />
        <Select
          allowClear
          placeholder="Số sao"
          style={{ width: 120 }}
          value={rating}
          onChange={setRating}
          options={[5, 4, 3, 2, 1].map((n) => ({ value: n, label: `${n} sao` }))}
        />
        <Select
          allowClear
          placeholder="Hiển thị"
          style={{ width: 140 }}
          value={hidden}
          onChange={setHidden}
          options={[
            { value: false, label: 'Đang hiện' },
            { value: true, label: 'Đã ẩn' },
          ]}
        />
      </Space>
      <Table
        rowKey="id"
        loading={isLoading}
        dataSource={data?.items || data || []}
        columns={[
          {
            title: 'Sản phẩm',
            render: (_, row) => row.product?.name || `#${row.productId}`,
          },
          {
            title: 'Khách',
            render: (_, row) => row.user?.fullName || row.user?.email,
          },
          {
            title: 'Sao',
            dataIndex: 'rating',
            width: 140,
            render: (v) => (
              <StarRating value={v} allowHalf={false} style={{ fontSize: 14 }} />
            ),
          },
          {
            title: 'Nội dung',
            dataIndex: 'content',
            ellipsis: true,
          },
          {
            title: 'Ngày',
            dataIndex: 'createdAt',
            width: 120,
            render: (v) => dayjs(v).format('DD/MM/YYYY'),
          },
          {
            title: 'Trạng thái',
            dataIndex: 'isHidden',
            width: 110,
            render: (v) =>
              v ? <Tag color="red">Đã ẩn</Tag> : <Tag color="green">Hiển thị</Tag>,
          },
          {
            title: 'Ẩn vi phạm',
            width: 110,
            render: (_, row) => (
              <Switch
                checked={!row.isHidden}
                loading={toggle.isPending}
                onChange={() => toggle.mutate(row.id)}
              />
            ),
          },
        ]}
      />
    </div>
  );
}
