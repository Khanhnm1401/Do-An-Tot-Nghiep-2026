import { Rate, Space, Switch, Table, Tag, Typography, message } from 'antd';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminReviewApi } from '../../../api/admin/review.api';
import dayjs from 'dayjs';

export default function AdminReviewsPage() {
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['admin-reviews'],
    queryFn: async () => (await adminReviewApi.list({ limit: 100 })).data,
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
            render: (v) => <Rate disabled value={v} style={{ fontSize: 14 }} />,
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
              <Space>
                <Switch
                  checked={!row.isHidden}
                  loading={toggle.isPending}
                  onChange={() => toggle.mutate(row.id)}
                />
              </Space>
            ),
          },
        ]}
      />
    </div>
  );
}
