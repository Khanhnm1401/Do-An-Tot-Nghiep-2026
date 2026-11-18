import {
  Alert,
  Breadcrumb,
  Button,
  Col,
  Empty,
  Form,
  Input,
  InputNumber,
  Progress,
  Rate,
  Row,
  Space,
  Spin,
  Table,
  Tag,
  Typography,
  message,
} from 'antd';
import {
  CheckCircleFilled,
  SafetyCertificateOutlined,
  CarOutlined,
  RetweetOutlined,
  ThunderboltOutlined,
} from '@ant-design/icons';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useEffect, useMemo, useState } from 'react';
import { productApi } from '../../../api/product.api';
import StarRating from '../../../components/product/StarRating';
import {
  PRODUCT_PLACEHOLDER,
  mainProductImage,
  onMediaError,
  resolveMediaUrl,
} from '../../../utils/mediaUrl';
import { reviewApi } from '../../../api/review.api';
import { formatCurrency } from '../../../utils/formatCurrency';
import { useCartStore } from '../../../stores/cartStore';
import { useAuthStore } from '../../../stores/authStore';
import ProductGrid from '../../../components/product/ProductGrid';
import { colors } from '../../../theme/tokens';

const { Title, Paragraph, Text } = Typography;

const box = {
  background: colors.white,
  border: `1px solid ${colors.border}`,
  borderRadius: 12,
  padding: 16,
};

export default function ProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const addItem = useCartStore((s) => s.addItem);
  const user = useAuthStore((s) => s.user);
  const [qty, setQty] = useState(1);
  const [activeIdx, setActiveIdx] = useState(0);
  const [form] = Form.useForm();

  const { data: product, isLoading } = useQuery({
    queryKey: ['product', slug],
    queryFn: async () => (await productApi.getBySlug(slug)).data,
  });

  const { data: reviewData, isLoading: reviewsLoading } = useQuery({
    queryKey: ['product-reviews', product?.id],
    enabled: Boolean(product?.id),
    queryFn: async () => (await reviewApi.byProduct(product.id, { limit: 50 })).data,
  });

  const { data: eligibility } = useQuery({
    queryKey: ['review-eligibility', product?.id, user?.id],
    enabled: Boolean(product?.id && user),
    queryFn: async () => (await reviewApi.eligibility(product.id)).data,
  });

  useEffect(() => {
    setActiveIdx(0);
    setQty(1);
  }, [slug]);

  const images = useMemo(() => {
    if (!product?.images?.length) return [PRODUCT_PLACEHOLDER];
    const sorted = [...product.images].sort((a, b) => {
      if (a.isMain !== b.isMain) return a.isMain ? -1 : 1;
      return (a.sortOrder || 0) - (b.sortOrder || 0);
    });
    return sorted.map((i) => resolveMediaUrl(i.imageUrl));
  }, [product]);

  const reviews = reviewData?.items || product?.reviews || [];

  const ratingBreakdown = useMemo(() => {
    const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    reviews.forEach((r) => {
      const star = Math.min(5, Math.max(1, Number(r.rating) || 0));
      counts[star] += 1;
    });
    return counts;
  }, [reviews]);

  const submitReview = useMutation({
    mutationFn: (values) =>
      reviewApi.create({
        productId: product.id,
        orderCode: eligibility?.orderCode,
        rating: values.rating,
        content: values.content,
      }),
    onSuccess: () => {
      message.success('Cảm ơn bạn đã đánh giá sản phẩm');
      form.resetFields();
      qc.invalidateQueries({ queryKey: ['product', slug] });
      qc.invalidateQueries({ queryKey: ['product-reviews', product.id] });
      qc.invalidateQueries({ queryKey: ['review-eligibility', product.id] });
    },
    onError: (e) => message.error(e.message),
  });

  if (isLoading) {
    return <Spin size="large" style={{ display: 'block', margin: '80px auto' }} />;
  }
  if (!product) return <div>Không tìm thấy sản phẩm</div>;

  const image = images[Math.min(activeIdx, images.length - 1)];
  const outOfStock = product.stockQuantity <= 0;
  const discount =
    product.originalPrice > product.price
      ? Math.round((1 - product.price / product.originalPrice) * 100)
      : 0;

  const handleAddCart = async () => {
    try {
      await addItem(product, qty);
      message.success('Đã thêm vào giỏ hàng');
    } catch (e) {
      message.error(e.message || 'Không thêm được vào giỏ');
    }
  };

  const handleBuyNow = async () => {
    try {
      await addItem(product, qty);
      navigate('/checkout');
    } catch (e) {
      message.error(e.message || 'Không thêm được vào giỏ');
    }
  };

  let reviewHint = null;
  if (!user) {
    reviewHint = (
      <Alert
        type="info"
        showIcon
        message="Bạn có thể xem nhận xét. Đăng nhập và mua hàng để gửi đánh giá."
        action={
          <Link to="/login">
            <Button size="small">Đăng nhập</Button>
          </Link>
        }
      />
    );
  } else if (eligibility?.reason === 'not_purchased') {
    reviewHint = (
      <Alert
        type="warning"
        showIcon
        message="Chỉ khách đã mua sản phẩm (đơn hoàn thành) mới được đánh giá."
      />
    );
  } else if (eligibility?.reason === 'already_reviewed') {
    reviewHint = <Alert type="success" showIcon message="Bạn đã đánh giá sản phẩm này." />;
  }

  const specRows = [
    { key: 'brand', label: 'Thương hiệu', value: product.brand?.name || '—' },
    { key: 'sku', label: 'SKU', value: product.sku },
    { key: 'category', label: 'Danh mục', value: product.category?.name || '—' },
    { key: 'skin', label: 'Loại da', value: product.skinType || 'Mọi loại da' },
    { key: 'stock', label: 'Tình trạng', value: outOfStock ? 'Hết hàng' : 'Còn hàng' },
  ];

  return (
    <div className="gs-fade-up">
      <Breadcrumb
        style={{ marginBottom: 16 }}
        items={[
          { title: <Link to="/">Trang chủ</Link> },
          {
            title: product.category ? (
              <Link to={`/category/${product.category.slug}`}>{product.category.name}</Link>
            ) : (
              'Sản phẩm'
            ),
          },
          { title: product.name },
        ]}
      />

      {/* Khối tổng quan */}
      <Row gutter={[20, 20]} style={{ marginBottom: 24 }}>
        <Col xs={24} lg={15}>
          <div style={{ ...box, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            {/* Thumbnails dọc (desktop) */}
            {images.length > 1 && (
              <div
                className="pd-thumbs"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                  maxHeight: 420,
                  overflowY: 'auto',
                }}
              >
                {images.map((src, idx) => (
                  <button
                    key={`${src}-${idx}`}
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    style={{
                      padding: 0,
                      border:
                        idx === activeIdx
                          ? `2px solid ${colors.dusty}`
                          : `1px solid ${colors.border}`,
                      borderRadius: 8,
                      cursor: 'pointer',
                      background: colors.white,
                      flexShrink: 0,
                    }}
                  >
                    <img
                      src={src}
                      alt=""
                      width={64}
                      height={64}
                      onError={onMediaError}
                      style={{ objectFit: 'cover', borderRadius: 6, display: 'block' }}
                    />
                  </button>
                ))}
              </div>
            )}

            <div style={{ flex: 1, minWidth: 220 }}>
              <img
                src={image}
                alt={product.name}
                onError={onMediaError}
                style={{
                  width: '100%',
                  borderRadius: 10,
                  objectFit: 'cover',
                  background: colors.cream,
                  aspectRatio: '1 / 1',
                  display: 'block',
                }}
              />
            </div>
          </div>
        </Col>

        <Col xs={24} lg={9}>
          <div style={{ ...box, marginBottom: 12 }}>
            {product.brand?.name && (
              <Link
                to={`/brand/${product.brand.id}`}
                style={{
                  color: colors.dustyDeep,
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                  fontSize: 13,
                }}
              >
                {product.brand.name}
              </Link>
            )}
            <Title level={3} style={{ marginTop: 6, marginBottom: 10, color: colors.text }}>
              {product.name}
            </Title>

            <Space wrap size="middle" style={{ marginBottom: 12 }}>
              <Space size={4}>
                <StarRating
                  value={Number(product.ratingAvg) || 0}
                  style={{ fontSize: 14 }}
                />
                <Text style={{ color: colors.earth, fontWeight: 600 }}>
                  {Number(product.ratingAvg || 0).toFixed(1)}
                </Text>
              </Space>
              <Text type="secondary">{product.reviewCount || 0} đánh giá</Text>
              <Text type="secondary">Đã bán {product.soldCount || 0}</Text>
            </Space>

            <div
              style={{
                background: colors.cream,
                borderRadius: 10,
                padding: '12px 14px',
                marginBottom: 14,
              }}
            >
              <Space align="baseline" wrap>
                <Text strong style={{ fontSize: 28, color: colors.earth, lineHeight: 1 }}>
                  {formatCurrency(product.price)}
                </Text>
                {discount > 0 && (
                  <>
                    <Text delete type="secondary" style={{ fontSize: 15 }}>
                      {formatCurrency(product.originalPrice)}
                    </Text>
                    <Tag
                      style={{
                        margin: 0,
                        background: colors.earth,
                        color: '#fff',
                        border: 'none',
                        fontWeight: 700,
                      }}
                    >
                      -{discount}%
                    </Tag>
                  </>
                )}
              </Space>
            </div>

            <Space wrap style={{ marginBottom: 14 }}>
              <Tag color="default" style={{ borderColor: colors.blush, background: colors.blush }}>
                <CarOutlined /> Giao hàng toàn quốc
              </Tag>
              <Tag color="default" style={{ borderColor: colors.border }}>
                {outOfStock ? 'Hết hàng' : `Còn ${product.stockQuantity} sp`}
              </Tag>
              <Tag color="default" style={{ borderColor: colors.border }}>
                Thanh toán COD / CK
              </Tag>
            </Space>

            <div style={{ marginBottom: 14 }}>
              <Text type="secondary" style={{ marginRight: 10 }}>
                Số lượng
              </Text>
              <InputNumber
                min={1}
                max={Math.max(1, product.stockQuantity || 1)}
                value={qty}
                onChange={(v) => setQty(v || 1)}
                disabled={outOfStock}
              />
            </div>

            <Space direction="vertical" style={{ width: '100%' }} size={10}>
              <Button
                type="primary"
                size="large"
                block
                disabled={outOfStock}
                onClick={handleAddCart}
                style={{
                  background: colors.earth,
                  borderColor: colors.earth,
                  height: 48,
                  fontWeight: 700,
                }}
              >
                Thêm vào giỏ
              </Button>
              <Button
                size="large"
                block
                disabled={outOfStock}
                onClick={handleBuyNow}
                style={{
                  background: colors.dustyDeep,
                  borderColor: colors.dustyDeep,
                  color: '#fff',
                  height: 48,
                  fontWeight: 700,
                }}
              >
                Mua ngay
              </Button>
            </Space>
          </div>

          <div style={{ ...box }}>
            <Space direction="vertical" size={12} style={{ width: '100%' }}>
              <Space>
                <SafetyCertificateOutlined style={{ color: colors.dusty, fontSize: 18 }} />
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>Cam kết chính hãng</div>
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    Nguồn nhập uy tín
                  </Text>
                </div>
              </Space>
              <Space>
                <ThunderboltOutlined style={{ color: colors.dusty, fontSize: 18 }} />
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>Giao hàng nhanh</div>
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    Toàn quốc
                  </Text>
                </div>
              </Space>
              <Space>
                <RetweetOutlined style={{ color: colors.dusty, fontSize: 18 }} />
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>Đổi trả 7 ngày</div>
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    Theo chính sách cửa hàng
                  </Text>
                </div>
              </Space>
            </Space>
          </div>
        </Col>
      </Row>

      <Row gutter={[20, 20]}>
        <Col xs={24} lg={16}>
          {/* Mô tả */}
          <div style={{ ...box, marginBottom: 16 }}>
            <Title level={4} style={{ marginTop: 0, color: colors.text }}>
              Mô tả sản phẩm
            </Title>
            <Paragraph style={{ whiteSpace: 'pre-wrap', color: colors.text }}>
              {product.description || 'Chưa có mô tả chi tiết.'}
            </Paragraph>
            {product.uses && (
              <>
                <Title level={5}>Công dụng</Title>
                <Paragraph style={{ whiteSpace: 'pre-wrap' }}>{product.uses}</Paragraph>
              </>
            )}
            {product.ingredients && (
              <>
                <Title level={5}>Thành phần</Title>
                <Paragraph style={{ whiteSpace: 'pre-wrap' }}>{product.ingredients}</Paragraph>
              </>
            )}
            {product.howToUse && (
              <>
                <Title level={5}>Hướng dẫn sử dụng</Title>
                <Paragraph style={{ whiteSpace: 'pre-wrap' }}>{product.howToUse}</Paragraph>
              </>
            )}
          </div>

          {/* Thông số */}
          <div style={{ ...box, marginBottom: 16 }}>
            <Title level={4} style={{ marginTop: 0 }}>
              Thông số sản phẩm
            </Title>
            <Table
              size="small"
              pagination={false}
              showHeader={false}
              rowKey="key"
              dataSource={specRows}
              columns={[
                {
                  dataIndex: 'label',
                  width: '40%',
                  render: (v) => <Text type="secondary">{v}</Text>,
                },
                { dataIndex: 'value', render: (v) => <Text strong>{v}</Text> },
              ]}
            />
          </div>

          {/* Đánh giá */}
          <div style={{ ...box, marginBottom: 16 }} id="reviews">
            <Title level={4} style={{ marginTop: 0 }}>
              Đánh giá từ khách đã mua
            </Title>
            <Paragraph type="secondary" style={{ marginTop: -4 }}>
              Ai cũng xem được nhận xét. Chỉ khách đã mua mới được gửi đánh giá.
            </Paragraph>

            <Row gutter={[24, 16]} style={{ marginBottom: 20 }}>
              <Col xs={24} sm={8} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 40, fontWeight: 700, color: colors.earth, lineHeight: 1 }}>
                  {Number(product.ratingAvg || 0).toFixed(1)}
                </div>
                <StarRating
                  value={Number(product.ratingAvg) || 0}
                  style={{ fontSize: 16 }}
                />
                <div>
                  <Text type="secondary">{product.reviewCount || 0} lượt đánh giá</Text>
                </div>
              </Col>
              <Col xs={24} sm={16}>
                {[5, 4, 3, 2, 1].map((star) => {
                  const count = ratingBreakdown[star] || 0;
                  const total = reviews.length || 1;
                  const pct = reviews.length ? Math.round((count / total) * 100) : 0;
                  return (
                    <div
                      key={star}
                      style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}
                    >
                      <Text style={{ width: 28 }}>{star}★</Text>
                      <Progress
                        percent={pct}
                        showInfo={false}
                        strokeColor={colors.blushDeep}
                        trailColor={colors.cream}
                        size="small"
                        style={{ flex: 1, margin: 0 }}
                      />
                      <Text type="secondary" style={{ width: 28, textAlign: 'right' }}>
                        {count}
                      </Text>
                    </div>
                  );
                })}
              </Col>
            </Row>

            {reviewHint && <div style={{ marginBottom: 16 }}>{reviewHint}</div>}

            {eligibility?.canReview && (
              <Form
                form={form}
                layout="vertical"
                style={{
                  marginBottom: 20,
                  padding: 14,
                  background: colors.cream,
                  borderRadius: 10,
                  border: `1px solid ${colors.border}`,
                }}
                initialValues={{ rating: 5 }}
                onFinish={(v) => submitReview.mutate(v)}
              >
                <Title level={5} style={{ marginTop: 0 }}>
                  Viết đánh giá của bạn
                </Title>
                <Form.Item name="rating" label="Số sao" rules={[{ required: true }]}>
                  <Rate />
                </Form.Item>
                <Form.Item
                  name="content"
                  label="Nhận xét"
                  rules={[{ required: true, min: 5, message: 'Viết ít nhất 5 ký tự' }]}
                >
                  <Input.TextArea rows={3} placeholder="Cảm nhận về chất lượng sản phẩm..." />
                </Form.Item>
                <Button
                  type="primary"
                  htmlType="submit"
                  loading={submitReview.isPending}
                  style={{ background: colors.dusty, borderColor: colors.dusty }}
                >
                  Gửi đánh giá
                </Button>
              </Form>
            )}

            {reviewsLoading ? (
              <Spin />
            ) : reviews.length === 0 ? (
              <Empty description="Chưa có đánh giá nào" />
            ) : (
              <Space direction="vertical" size={16} style={{ width: '100%' }}>
                {reviews.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      borderTop: `1px solid ${colors.border}`,
                      paddingTop: 14,
                    }}
                  >
                    <Space wrap style={{ marginBottom: 6 }}>
                      <Text strong>{item.user?.fullName || 'Khách hàng'}</Text>
                      <Tag
                        icon={<CheckCircleFilled />}
                        style={{
                          margin: 0,
                          color: colors.dustyDeep,
                          background: colors.blush,
                          border: 'none',
                          fontSize: 12,
                        }}
                      >
                        Đã mua hàng
                      </Tag>
                      <StarRating
                        value={item.rating}
                        allowHalf={false}
                        style={{ fontSize: 13 }}
                      />
                    </Space>
                    <div>
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        {new Date(item.createdAt).toLocaleDateString('vi-VN')}
                      </Text>
                    </div>
                    <Paragraph style={{ marginBottom: 0, marginTop: 6 }}>
                      {item.content || (
                        <Text type="secondary">Không có nội dung nhận xét</Text>
                      )}
                    </Paragraph>
                  </div>
                ))}
              </Space>
            )}
          </div>
        </Col>

        <Col xs={24} lg={8}>
          <div style={{ ...box, position: 'sticky', top: 80 }}>
            <Title level={5} style={{ marginTop: 0 }}>
              Sản phẩm liên quan
            </Title>
            {(product.related || []).length === 0 ? (
              <Empty description="Chưa có gợi ý" image={Empty.PRESENTED_IMAGE_SIMPLE} />
            ) : (
              <Space direction="vertical" size={12} style={{ width: '100%' }}>
                {product.related.slice(0, 6).map((p) => {
                  const img = mainProductImage(p);
                  return (
                    <Link
                      key={p.id}
                      to={`/product/${p.slug}`}
                      style={{
                        display: 'flex',
                        gap: 10,
                        alignItems: 'center',
                        padding: 8,
                        borderRadius: 8,
                        border: `1px solid ${colors.border}`,
                      }}
                    >
                      <img
                        src={img}
                        onError={onMediaError}
                        alt=""
                        width={64}
                        height={64}
                        style={{ objectFit: 'cover', borderRadius: 6 }}
                      />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <Paragraph
                          ellipsis={{ rows: 2 }}
                          style={{ marginBottom: 4, fontSize: 13 }}
                        >
                          {p.name}
                        </Paragraph>
                        <Text strong style={{ color: colors.earth, fontSize: 13 }}>
                          {formatCurrency(p.price)}
                        </Text>
                      </div>
                    </Link>
                  );
                })}
              </Space>
            )}
          </div>
        </Col>
      </Row>

      {product.related?.length > 0 && (
        <section style={{ marginTop: 32 }}>
          <h2 className="gs-section-title">Có thể bạn cũng thích</h2>
          <ProductGrid products={product.related} />
        </section>
      )}
    </div>
  );
}
