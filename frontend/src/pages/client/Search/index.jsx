import {
  Breadcrumb,
  Button,
  Col,
  Grid,
  InputNumber,
  Pagination,
  Row,
  Select,
  Space,
  Spin,
  Typography,
} from 'antd';
import { useQuery } from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router-dom';
import { productApi } from '../../../api/product.api';
import { categoryApi } from '../../../api/category.api';
import { brandApi } from '../../../api/brand.api';
import ProductGrid from '../../../components/product/ProductGrid';
import { colors } from '../../../theme/tokens';
import { formatCurrency } from '../../../utils/formatCurrency';

const { useBreakpoint } = Grid;
const PAGE_SIZE = 24;

const SORTS = [
  { value: 'newest', label: 'Mới nhất' },
  { value: 'bestseller', label: 'Bán chạy' },
  { value: 'price_asc', label: 'Giá thấp → cao' },
  { value: 'price_desc', label: 'Giá cao → thấp' },
];

const PRICE_PRESETS = [
  { label: 'Dưới 200k', min: undefined, max: 200000 },
  { label: '200–400k', min: 200000, max: 400000 },
  { label: '400–700k', min: 400000, max: 700000 },
  { label: 'Trên 700k', min: 700000, max: undefined },
];

export default function SearchPage({ categorySlug }) {
  const screens = useBreakpoint();
  const isMobile = !screens.md;
  const [params, setParams] = useSearchParams();

  const q = params.get('q') || '';
  const sort = params.get('sort') || 'bestseller';
  const page = Math.max(1, Number(params.get('page') || 1));
  const brand = params.get('brand') || undefined;
  const minPrice = params.get('minPrice') ? Number(params.get('minPrice')) : undefined;
  const maxPrice = params.get('maxPrice') ? Number(params.get('maxPrice')) : undefined;

  const patchParams = (patch, { resetPage = true } = {}) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([key, value]) => {
      if (value === undefined || value === null || value === '') next.delete(key);
      else next.set(key, String(value));
    });
    if (resetPage) next.delete('page');
    setParams(next);
  };

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => (await categoryApi.tree()).data,
  });

  const { data: brands = [] } = useQuery({
    queryKey: ['brands'],
    queryFn: async () => (await brandApi.list()).data,
  });

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['products', categorySlug, q, sort, page, brand, minPrice, maxPrice],
    queryFn: async () =>
      (
        await productApi.list({
          q: q || undefined,
          category: categorySlug || undefined,
          sort,
          page,
          limit: PAGE_SIZE,
          brand: brand || undefined,
          minPrice: minPrice || undefined,
          maxPrice: maxPrice || undefined,
        })
      ).data,
    placeholderData: (prev) => prev,
  });

  const activeCat =
    categories
      ?.flatMap((c) => [c, ...(c.children || [])])
      .find((c) => c.slug === categorySlug) || null;

  const parentCat = categorySlug
    ? categories?.find(
        (c) => c.slug === categorySlug || c.children?.some((x) => x.slug === categorySlug),
      )
    : null;

  const sidebarCats = parentCat?.children?.length
    ? parentCat.children
    : categories || [];

  const title = activeCat?.name
    ? activeCat.name
    : q
      ? `Kết quả: “${q}”`
      : 'Tất cả sản phẩm';

  const total = data?.meta?.total ?? 0;
  const hasFilters = Boolean(brand || minPrice || maxPrice);

  const clearFilters = () => {
    patchParams({ brand: undefined, minPrice: undefined, maxPrice: undefined });
  };

  const filterPanel = (
    <aside className="gs-sidebar">
      <h4>{parentCat?.name || 'Danh mục'}</h4>
      <Link to="/search" className={!categorySlug ? 'active' : undefined}>
        Tất cả sản phẩm
      </Link>
      <Link to="/brands">Thương hiệu</Link>
      {(sidebarCats || []).map((c) => (
        <Link
          key={c.id || c.slug}
          to={`/category/${c.slug}${q ? `?q=${encodeURIComponent(q)}` : ''}`}
          className={categorySlug === c.slug ? 'active' : undefined}
        >
          {c.name}
        </Link>
      ))}

      <h4 style={{ marginTop: 20 }}>Thương hiệu</h4>
      <Select
        allowClear
        showSearch
        optionFilterProp="label"
        placeholder="Chọn thương hiệu"
        style={{ width: '100%', marginBottom: 12 }}
        value={brand ? Number(brand) : undefined}
        options={(brands || []).map((b) => ({ value: b.id, label: b.name }))}
        onChange={(v) => patchParams({ brand: v })}
      />

      <h4>Khoảng giá</h4>
      <Space orientation="vertical" style={{ width: '100%' }} size={8}>
        {PRICE_PRESETS.map((p) => {
          const active = minPrice === p.min && maxPrice === p.max;
          return (
            <button
              key={p.label}
              type="button"
              className={`linkish${active ? ' active' : ''}`}
              onClick={() =>
                patchParams({
                  minPrice: p.min,
                  maxPrice: p.max,
                })
              }
            >
              {p.label}
            </button>
          );
        })}
      </Space>
      <Space style={{ marginTop: 10, width: '100%' }} wrap>
        <InputNumber
          min={0}
          step={50000}
          placeholder="Từ"
          value={minPrice}
          formatter={(v) => (v != null ? `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',') : '')}
          parser={(v) => v?.replace(/,/g, '')}
          onChange={(v) => patchParams({ minPrice: v ?? undefined })}
          style={{ width: '100%' }}
        />
        <InputNumber
          min={0}
          step={50000}
          placeholder="Đến"
          value={maxPrice}
          formatter={(v) => (v != null ? `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',') : '')}
          parser={(v) => v?.replace(/,/g, '')}
          onChange={(v) => patchParams({ maxPrice: v ?? undefined })}
          style={{ width: '100%' }}
        />
      </Space>
      {hasFilters && (
        <Button type="link" onClick={clearFilters} style={{ paddingLeft: 0, marginTop: 8 }}>
          Xóa bộ lọc
        </Button>
      )}
    </aside>
  );

  return (
    <div>
      <Breadcrumb
        style={{ marginBottom: 16 }}
        items={[
          { title: <Link to="/">Trang chủ</Link> },
          { title: <Link to="/search">Sản phẩm</Link> },
          ...(parentCat && parentCat.slug !== categorySlug
            ? [{ title: <Link to={`/category/${parentCat.slug}`}>{parentCat.name}</Link> }]
            : []),
          ...(activeCat ? [{ title: activeCat.name }] : q ? [{ title: q }] : []),
        ]}
      />

      <Row gutter={[20, 20]}>
        {!isMobile && (
          <Col md={6} lg={5}>
            {filterPanel}
          </Col>
        )}

        <Col xs={24} md={18} lg={19}>
          <Typography.Title
            level={3}
            style={{ marginTop: 0, marginBottom: 4, color: colors.text }}
          >
            {title}
            <Typography.Text type="secondary" style={{ fontSize: 16, fontWeight: 400 }}>
              {' '}
              ({total})
            </Typography.Text>
          </Typography.Title>

          {(brand || minPrice || maxPrice) && (
            <Typography.Paragraph type="secondary" style={{ marginBottom: 8 }}>
              Đang lọc
              {brand
                ? ` · ${brands.find((b) => String(b.id) === String(brand))?.name || `Brand #${brand}`}`
                : ''}
              {minPrice || maxPrice
                ? ` · ${minPrice ? formatCurrency(minPrice) : '0đ'} – ${maxPrice ? formatCurrency(maxPrice) : '∞'}`
                : ''}
            </Typography.Paragraph>
          )}

          {isMobile && (
            <Space wrap style={{ marginBottom: 12, width: '100%' }}>
              <Select
                allowClear
                showSearch
                optionFilterProp="label"
                placeholder="Thương hiệu"
                style={{ minWidth: 160 }}
                value={brand ? Number(brand) : undefined}
                options={(brands || []).map((b) => ({ value: b.id, label: b.name }))}
                onChange={(v) => patchParams({ brand: v })}
              />
              <Select
                allowClear
                placeholder="Khoảng giá"
                style={{ minWidth: 140 }}
                value={
                  PRICE_PRESETS.find((p) => p.min === minPrice && p.max === maxPrice)?.label
                }
                options={PRICE_PRESETS.map((p) => ({ value: p.label, label: p.label }))}
                onChange={(label) => {
                  const p = PRICE_PRESETS.find((x) => x.label === label);
                  if (!p) return clearFilters();
                  patchParams({ minPrice: p.min, maxPrice: p.max });
                }}
              />
              {hasFilters && (
                <Button type="link" onClick={clearFilters}>
                  Xóa lọc
                </Button>
              )}
            </Space>
          )}

          <div className="gs-sort-tabs">
            {SORTS.map((s) => (
              <button
                key={s.value}
                type="button"
                className={`gs-sort-tab${sort === s.value ? ' active' : ''}`}
                onClick={() => patchParams({ sort: s.value })}
              >
                {s.label}
              </button>
            ))}
          </div>

          {isLoading ? (
            <Spin />
          ) : (
            <>
              <div style={{ opacity: isFetching ? 0.7 : 1 }}>
                <ProductGrid products={data?.items || []} />
              </div>
              {total > PAGE_SIZE && (
                <div style={{ display: 'flex', justifyContent: 'center', marginTop: 28 }}>
                  <Pagination
                    current={page}
                    pageSize={PAGE_SIZE}
                    total={total}
                    showSizeChanger={false}
                    showTotal={(t, range) => `${range[0]}–${range[1]} / ${t} sản phẩm`}
                    onChange={(p) => {
                      patchParams({ page: p }, { resetPage: false });
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                  />
                </div>
              )}
              {!total && (
                <Typography.Paragraph type="secondary" style={{ marginTop: 24 }}>
                  Không có sản phẩm phù hợp. Thử xóa bộ lọc hoặc đổi từ khóa.
                </Typography.Paragraph>
              )}
            </>
          )}
        </Col>
      </Row>
    </div>
  );
}
