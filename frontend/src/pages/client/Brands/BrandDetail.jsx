import {
  Breadcrumb,
  Empty,
  Pagination,
  Spin,
  Typography,
} from 'antd';
import { useQuery } from '@tanstack/react-query';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { brandApi } from '../../../api/brand.api';
import { productApi } from '../../../api/product.api';
import ProductGrid from '../../../components/product/ProductGrid';
import { colors } from '../../../theme/tokens';

const PAGE_SIZE = 24;

export default function BrandDetailPage() {
  const { id } = useParams();
  const [params, setParams] = useSearchParams();
  const page = Math.max(1, Number(params.get('page') || 1));

  const { data: brand, isLoading: loadingBrand, isError } = useQuery({
    queryKey: ['brand', id],
    queryFn: async () => (await brandApi.getById(id)).data,
    enabled: Boolean(id),
  });

  const { data, isLoading } = useQuery({
    queryKey: ['products', 'brand', id, page],
    queryFn: async () =>
      (
        await productApi.list({
          brand: id,
          page,
          limit: PAGE_SIZE,
          sort: 'bestseller',
        })
      ).data,
    enabled: Boolean(id),
  });

  if (loadingBrand) return <Spin style={{ display: 'block', margin: '48px auto' }} />;
  if (isError || !brand) {
    return (
      <Empty description="Không tìm thấy thương hiệu">
        <Link to="/brands">Xem tất cả thương hiệu</Link>
      </Empty>
    );
  }

  const total = data?.meta?.total ?? brand.productCount ?? 0;

  return (
    <div>
      <Breadcrumb
        style={{ marginBottom: 16 }}
        items={[
          { title: <Link to="/">Trang chủ</Link> },
          { title: <Link to="/brands">Thương hiệu</Link> },
          { title: brand.name },
        ]}
      />
      <Typography.Title level={3} style={{ color: colors.text, marginTop: 0 }}>
        {brand.name}
        <Typography.Text type="secondary" style={{ fontSize: 16, fontWeight: 400 }}>
          {' '}
          ({total} sản phẩm)
        </Typography.Text>
      </Typography.Title>

      {isLoading ? (
        <Spin />
      ) : !data?.items?.length ? (
        <Empty description="Thương hiệu chưa có sản phẩm đang bán" />
      ) : (
        <>
          <ProductGrid products={data.items} />
          {total > PAGE_SIZE && (
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: 28 }}>
              <Pagination
                current={page}
                pageSize={PAGE_SIZE}
                total={total}
                showSizeChanger={false}
                onChange={(p) => {
                  const next = new URLSearchParams(params);
                  if (p <= 1) next.delete('page');
                  else next.set('page', String(p));
                  setParams(next);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
}
