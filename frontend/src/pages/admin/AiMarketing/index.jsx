import {
  Button,
  Card,
  Col,
  DatePicker,
  Form,
  Input,
  InputNumber,
  Row,
  Select,
  Space,
  Statistic,
  Tabs,
  Table,
  Tag,
  Typography,
  message,
  Spin,
  List,
  Divider,
  Alert,
  Switch,
  Progress,
  Collapse,
  Tooltip as AntTooltip,
} from 'antd';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import dayjs from 'dayjs';
import { useSearchParams } from 'react-router-dom';
import {
  CheckCircleFilled,
  DownloadOutlined,
  FileMarkdownOutlined,
  SearchOutlined,
  TrophyOutlined,
} from '@ant-design/icons';
import { marketingApi } from '../../../api/admin/marketing.api';
import { adminProductApi, productApi } from '../../../api/product.api';
import { formatCurrency } from '../../../utils/formatCurrency';
import {
  downloadMarketingMarkdown,
  printMarketingPdf,
} from '../../../utils/marketingExport';

const COLORS = ['#2F6B4F', '#C4A574', '#5B8A72', '#8B5E3C'];

export default function AiMarketingPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialProductId = Number(searchParams.get('productId')) || undefined;
  const [productId, setProductId] = useState(initialProductId);
  const [analysis, setAnalysis] = useState(null);
  const [plan, setPlan] = useState(null);
  const [contents, setContents] = useState(null);
  const [campaignId, setCampaignId] = useState(null);
  const [compare, setCompare] = useState(null);
  const [compareLimit, setCompareLimit] = useState(5);
  const [compareReindex, setCompareReindex] = useState(false);
  /** 'auto' = top bán chạy theo số SP; 'manual' = chỉ định productIds */
  const [compareMode, setCompareMode] = useState('auto');
  const [compareProductIds, setCompareProductIds] = useState([]);
  const [compareProductOptions, setCompareProductOptions] = useState([]);
  const [compareSearchLoading, setCompareSearchLoading] = useState(false);
  const [assets, setAssets] = useState(null);
  const [lastCallMeta, setLastCallMeta] = useState(null);
  const [suggestItems, setSuggestItems] = useState([]);
  const [productSearchText, setProductSearchText] = useState('');
  const [selectedProductLabel, setSelectedProductLabel] = useState('');
  const [productSearchLoading, setProductSearchLoading] = useState(false);
  const [suggestOpen, setSuggestOpen] = useState(false);
  const suggestTimer = useRef(null);
  const searchSeq = useRef(0);
  const [form] = Form.useForm();
  const [contentForm] = Form.useForm();
  const qc = useQueryClient();

  useEffect(() => {
    const fromUrl = Number(searchParams.get('productId'));
    if (fromUrl && fromUrl !== productId) setProductId(fromUrl);
  }, [searchParams]); // eslint-disable-line react-hooks/exhaustive-deps

  const applyProductSelection = (product) => {
    if (!product?.id) {
      setProductId(undefined);
      setSelectedProductLabel('');
      setProductSearchText('');
      setSuggestOpen(false);
      setSearchParams({});
      setAnalysis(null);
      setPlan(null);
      setContents(null);
      return;
    }
    setProductId(product.id);
    setSelectedProductLabel(product.name);
    setProductSearchText(product.name);
    setSuggestOpen(false);
    setSuggestItems([]);
    setAnalysis(null);
    setPlan(null);
    setContents(null);
    setSearchParams({ productId: String(product.id) });
    message.success(`Đã chọn: ${product.name}`);
  };

  const searchProducts = async (raw) => {
    const term = String(raw || '').trim();
    const seq = ++searchSeq.current;
    if (!term) {
      setSuggestItems([]);
      setSuggestOpen(false);
      setProductSearchLoading(false);
      return [];
    }
    setProductSearchLoading(true);
    setSuggestOpen(true);
    try {
      const res = await productApi.suggest(term);
      let rows = [];
      if (Array.isArray(res?.data)) rows = res.data;
      else if (Array.isArray(res)) rows = res;
      else if (Array.isArray(res?.data?.items)) rows = res.data.items;
      if (seq !== searchSeq.current) return [];
      setSuggestItems(rows);
      setSuggestOpen(true);
      return rows;
    } catch (e) {
      console.warn('[AI Marketing] suggest failed', e?.message || e);
      if (seq === searchSeq.current) {
        setSuggestItems([]);
        setSuggestOpen(true);
      }
      return [];
    } finally {
      if (seq === searchSeq.current) setProductSearchLoading(false);
    }
  };

  const onProductSearch = (value) => {
    setProductSearchText(value);
    // Đang gõ lại → bỏ chọn cũ cho đến khi bấm 1 gợi ý
    if (productId) {
      setProductId(undefined);
      setSelectedProductLabel('');
      setSearchParams({});
    }
    if (suggestTimer.current) clearTimeout(suggestTimer.current);
    suggestTimer.current = setTimeout(() => searchProducts(value), 180);
  };

  useEffect(() => {
    return () => {
      if (suggestTimer.current) clearTimeout(suggestTimer.current);
    };
  }, []);

  // Load nhãn SP khi mở từ URL / Sửa sản phẩm
  useEffect(() => {
    if (!productId) return;
    if (selectedProductLabel) return;
    adminProductApi
      .getById(productId)
      .then((res) => {
        if (!res.data) return;
        setSelectedProductLabel(res.data.name);
        setProductSearchText(res.data.name);
      })
      .catch(() => {});
  }, [productId]); // eslint-disable-line react-hooks/exhaustive-deps

  const { data: stats, isLoading: loadingStats } = useQuery({
    queryKey: ['ai-stats'],
    queryFn: async () => (await marketingApi.stats()).data,
  });

  const { data: aiStatus } = useQuery({
    queryKey: ['ai-status'],
    queryFn: async () => (await marketingApi.status()).data,
    refetchInterval: 60_000,
  });

  const isMockMode = aiStatus?.mode === 'mock';
  const ragIsPg = aiStatus?.ragBackend === 'pgvector';
  const lastWasFallback =
    lastCallMeta?.fallback || String(lastCallMeta?.model || '').includes('mock');

  const modeTag = (
    <Space size={4} wrap>
      <Tag color={isMockMode ? 'orange' : lastWasFallback ? 'gold' : 'green'}>
        {isMockMode
          ? 'Mock (chưa Gemini)'
          : lastWasFallback
            ? `Gemini cấu hình · kết quả vừa rồi: ${lastCallMeta?.model || 'mock'}`
            : `Gemini · ${aiStatus?.model || ''}`}
      </Tag>
      <Tag color={ragIsPg ? 'geekblue' : 'default'}>
        {ragIsPg ? 'RAG · pgvector' : 'RAG · JSON cosine'}
      </Tag>
    </Space>
  );

  const rememberMeta = (data) => {
    if (!data) return;
    setLastCallMeta({
      model: data.model,
      source: data.source,
      fallback: data.fallback,
      fallbackReason: data.fallbackReason,
    });
  };

  const ResultMeta = ({ model, ragUsed, source, fallback, fallbackReason }) => {
    const isMock = fallback || String(model || '').includes('mock');
    return (
      <Space size={4} wrap>
        <Tag color={isMock ? 'orange' : 'green'}>
          {isMock
            ? `Mock${fallback ? '-fallback' : ''} · ${model || '—'}`
            : `Gemini · ${model || source || '—'}`}
        </Tag>
        {fallbackReason ? <Tag color="volcano">{fallbackReason}</Tag> : null}
        <Tag color="blue">RAG: {ragUsed ?? 0} chunk</Tag>
      </Space>
    );
  };

  const { data: history } = useQuery({
    queryKey: ['ai-history'],
    queryFn: async () => (await marketingApi.history({ limit: 20 })).data,
  });

  const { data: campaigns } = useQuery({
    queryKey: ['ai-campaigns'],
    queryFn: async () => (await marketingApi.campaigns({ limit: 20 })).data,
  });

  const { data: savedContents } = useQuery({
    queryKey: ['ai-saved-contents'],
    queryFn: async () => (await marketingApi.listContents({ limit: 30 })).data,
  });

  const reindex = useMutation({
    mutationFn: () => marketingApi.reindex(productId),
    onSuccess: (res) => message.success(`Đã index ${res.data.chunks || res.data.count} chunk(s)`),
    onError: (e) => message.error(e.message),
  });

  const analyze = useMutation({
    mutationFn: () => marketingApi.analyze({ productId, campaignId }),
    onSuccess: (res) => {
      setAnalysis(res.data);
      rememberMeta(res.data);
      const fb = res.data.fallback || String(res.data.model || '').includes('mock');
      message[fb ? 'warning' : 'success'](
        fb
          ? `Phân tích bằng mock-fallback (${res.data.model})${res.data.fallbackReason ? ` — ${res.data.fallbackReason}` : ''}`
          : `Phân tích xong · Gemini · RAG ${res.data.ragUsed || 0} chunk`,
      );
      qc.invalidateQueries({ queryKey: ['ai-history'] });
      qc.invalidateQueries({ queryKey: ['ai-stats'] });
      qc.invalidateQueries({ queryKey: ['ai-status'] });
    },
    onError: (e) => message.error(e.message),
  });

  const createPlan = useMutation({
    mutationFn: (values) =>
      marketingApi.plan({
        productId,
        ...values,
        startDate: values.range?.[0]?.format('YYYY-MM-DD'),
        endDate: values.range?.[1]?.format('YYYY-MM-DD'),
        channels: values.channels,
      }),
    onSuccess: (res) => {
      setPlan(res.data);
      setCampaignId(res.data.campaignId);
      rememberMeta(res.data);
      const fb = res.data.fallback || String(res.data.model || '').includes('mock');
      message[fb ? 'warning' : 'success'](
        fb ? `Kế hoạch mock-fallback · ${res.data.model}` : 'Đã sinh kế hoạch marketing (Gemini)',
      );
      qc.invalidateQueries({ queryKey: ['ai-campaigns'] });
      qc.invalidateQueries({ queryKey: ['ai-history'] });
      qc.invalidateQueries({ queryKey: ['ai-stats'] });
    },
    onError: (e) => message.error(e.message),
  });

  const genContent = useMutation({
    mutationFn: (values) =>
      marketingApi.generateContent({
        productId,
        campaignId,
        ...values,
      }),
    onSuccess: (res) => {
      setContents(res.data);
      rememberMeta(res.data);
      const fb = res.data.fallback || String(res.data.model || '').includes('mock');
      message[fb ? 'warning' : 'success'](
        fb ? `Nội dung mock-fallback · ${res.data.model}` : 'Đã sinh nội dung (Gemini)',
      );
      qc.invalidateQueries({ queryKey: ['ai-history'] });
    },
    onError: (e) => message.error(e.message),
  });

  const saveContent = useMutation({
    mutationFn: (payload) => marketingApi.saveContent(payload),
    onSuccess: () => {
      message.success('Đã lưu nội dung — xem tab «Lịch sử & chiến dịch»');
      qc.invalidateQueries({ queryKey: ['ai-stats'] });
      qc.invalidateQueries({ queryKey: ['ai-campaigns'] });
      qc.invalidateQueries({ queryKey: ['ai-saved-contents'] });
    },
    onError: (e) => message.error(e.message),
  });

  const searchCompareProducts = async (raw) => {
    const term = String(raw || '').trim();
    if (!term) return;
    setCompareSearchLoading(true);
    try {
      const res = await productApi.suggest(term);
      let rows = [];
      if (Array.isArray(res?.data)) rows = res.data;
      else if (Array.isArray(res)) rows = res;
      const opts = rows.map((p) => ({
        value: p.id,
        label: `#${p.id} · ${p.name}${p.brand?.name ? ` (${p.brand.name})` : ''}`,
      }));
      setCompareProductOptions((prev) => {
        const map = new Map(prev.map((o) => [o.value, o]));
        opts.forEach((o) => map.set(o.value, o));
        return [...map.values()];
      });
    } catch {
      /* ignore */
    } finally {
      setCompareSearchLoading(false);
    }
  };

  const runCompare = useMutation({
    mutationFn: () => {
      if (compareMode === 'manual') {
        if (!compareProductIds.length) {
          return Promise.reject(new Error('Chọn ít nhất 1 sản phẩm để so sánh'));
        }
        if (compareProductIds.length > 15) {
          return Promise.reject(new Error('Tối đa 15 sản phẩm mỗi lần so sánh'));
        }
        return marketingApi.compareRag({
          productIds: compareProductIds,
          reindex: compareReindex,
        });
      }
      return marketingApi.compareRag({
        limit: compareLimit,
        reindex: compareReindex,
      });
    },
    onSuccess: (res) => {
      setCompare(res.data);
      const mode =
        res.data?.summary?.selectionMode === 'manual'
          ? 'theo danh sách chỉ định'
          : 'top bán chạy';
      message.success(
        `Đã so sánh ${res.data?.summary?.productCount || 0} SP (${mode}, RAG vs No-RAG)`,
      );
    },
    onError: (e) =>
      message.error(
        e.message?.includes('timeout')
          ? 'So sánh quá lâu / timeout — giảm Số SP xuống 3–5 rồi chạy lại'
          : e.message,
      ),
  });

  const suggestAssets = useMutation({
    mutationFn: () =>
      marketingApi.suggestAssets({
        productId,
        campaignId,
        plan: plan?.result || undefined,
        goal: form.getFieldValue('goal'),
        audience: form.getFieldValue('targetAudience'),
        budget: form.getFieldValue('budget'),
      }),
    onSuccess: (res) => {
      setAssets(res.data);
      rememberMeta(res.data);
      const fb = res.data.fallback || String(res.data.model || '').includes('mock');
      message[fb ? 'warning' : 'success'](
        fb
          ? `Gợi ý assets mock-fallback · ${res.data.model}`
          : `Đã gợi ý voucher/banner (Gemini · ${res.data.model})`,
      );
    },
    onError: (e) => message.error(e.message),
  });

  const applyVoucher = useMutation({
    mutationFn: (v) => marketingApi.applyVoucherSuggestion(v),
    onSuccess: (res) => {
      message.success(`Đã tạo voucher ${res.data?.code}`);
      qc.invalidateQueries({ queryKey: ['admin-vouchers'] });
    },
    onError: (e) => message.error(e.message),
  });

  const applyBanner = useMutation({
    mutationFn: (b) => marketingApi.applyBannerSuggestion(b),
    onSuccess: () => {
      message.success('Đã tạo banner');
      qc.invalidateQueries({ queryKey: ['admin-banners'] });
    },
    onError: (e) => message.error(e.message),
  });

  const budgetChart = (plan?.result?.budgetAllocation || []).map((b) => ({
    name: b.channel,
    value: Number(b.amount) || 0,
  }));

  const selectedProductName = selectedProductLabel || '';

  const exportPayload = () => ({
    productName: selectedProductName,
    aiStatus,
    analysis,
    plan,
    contents,
    compare,
  });

  const canExport = Boolean(
    analysis?.result || plan?.result || contents?.result || compare?.rows?.length,
  );

  const compareChartData = useMemo(() => {
    if (!compare?.rows?.length) return [];
    return compare.rows.map((r) => {
      const full = r.productName || `SP #${r.productId}`;
      return {
        name: full.length > 18 ? `${full.slice(0, 16)}…` : full,
        fullName: full,
        'Có RAG': r.withRag?.groundedness || 0,
        'Không RAG': r.withoutRag?.groundedness || 0,
      };
    });
  }, [compare]);

  const compareVerdict = useMemo(() => {
    if (!compare?.summary) return null;
    const s = compare.summary;
    const delta =
      (s.avgGroundednessWithRag || 0) - (s.avgGroundednessWithoutRag || 0);
    const winRate = s.productCount
      ? Math.round(((s.ragWins || 0) / s.productCount) * 100)
      : 0;
    let tone = 'info';
    let headline = 'Hai cách chạy gần như ngang nhau';
    let detail =
      'Trên các sản phẩm vừa test, AI có RAG và không RAG bám dữ liệu cửa hàng ở mức tương đương.';
    if (delta >= 8 || (s.ragWins || 0) > s.productCount / 2) {
      tone = 'success';
      headline = 'Có RAG giúp AI bám đúng thông tin sản phẩm hơn';
      detail = `Trung bình AI đọc dữ liệu cửa hàng tốt hơn khoảng ${Math.abs(delta)} điểm % khi bật RAG. RAG thắng ${s.ragWins}/${s.productCount} sản phẩm (${winRate}%).`;
    } else if (delta <= -8) {
      tone = 'warning';
      headline = 'Lần này không RAG không kém hơn rõ — nên kiểm tra dữ liệu / reindex';
      detail = `Điểm trung bình không RAG cao hơn khoảng ${Math.abs(delta)} điểm %. Có thể chunk RAG thiếu hoặc chưa đồng bộ.`;
    }
    return { tone, headline, detail, delta, winRate };
  }, [compare]);

  const onExportMd = () => {
    if (!canExport) return message.warning('Chưa có kết quả AI để xuất');
    downloadMarketingMarkdown(
      exportPayload(),
      `glowskin-ai-${productId || 'report'}-${new Date().toISOString().slice(0, 10)}.md`,
    );
    message.success('Đã tải file Markdown');
  };

  const onExportPdf = () => {
    if (!canExport) return message.warning('Chưa có kết quả AI để xuất');
    try {
      printMarketingPdf(exportPayload());
    } catch (e) {
      message.error(e.message);
    }
  };

  return (
    <div>
      <Space
        align="center"
        style={{ marginBottom: 8, width: '100%', justifyContent: 'space-between' }}
        wrap
      >
        <Space align="center" wrap>
          <Typography.Title level={3} style={{ margin: 0 }}>
            AI Marketing
          </Typography.Title>
          {modeTag}
        </Space>
        <Space wrap>
          <AntTooltip
            title={
              canExport
                ? 'Tải báo cáo Markdown từ kết quả AI hiện tại'
                : 'Chạy phân tích / lập kế hoạch / sinh nội dung / so sánh RAG trước'
            }
          >
            <Button
              icon={<FileMarkdownOutlined />}
              disabled={!canExport}
              onClick={onExportMd}
            >
              Xuất Markdown
            </Button>
          </AntTooltip>
          <AntTooltip
            title={
              canExport
                ? 'In / lưu PDF từ kết quả AI hiện tại'
                : 'Chạy phân tích / lập kế hoạch / sinh nội dung / so sánh RAG trước'
            }
          >
            <Button
              type="primary"
              icon={<DownloadOutlined />}
              disabled={!canExport}
              onClick={onExportPdf}
            >
              Xuất PDF
            </Button>
          </AntTooltip>
        </Space>
      </Space>
      {aiStatus?.hint && (
        <Typography.Paragraph type="secondary" style={{ marginBottom: 8 }}>
          {aiStatus.hint}
        </Typography.Paragraph>
      )}
      {lastWasFallback && !isMockMode && (
        <Alert
          type="warning"
          showIcon
          style={{ marginBottom: 16 }}
          message="Kết quả vừa rồi là mock-fallback, không phải Gemini thật"
          description={
            lastCallMeta?.fallbackReason
              ? `Lý do: ${lastCallMeta.fallbackReason}. Badge xanh “Gemini” chỉ nghĩa là đã cấu hình key — nội dung request này đã fallback.`
              : 'Badge cấu hình Gemini ≠ nội dung Gemini. Xem tag trên từng kết quả (model mock-fallback).'
          }
        />
      )}

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={12} md={6}>
          <Card loading={loadingStats}>
            <Statistic title="Chiến dịch" value={stats?.campaigns || 0} />
          </Card>
        </Col>
        <Col xs={12} md={6}>
          <Card loading={loadingStats}>
            <Statistic title="Nội dung đã lưu" value={stats?.contents || 0} />
          </Card>
        </Col>
        <Col xs={12} md={6}>
          <Card loading={loadingStats}>
            <Statistic title="Lần phân tích" value={stats?.analyses || 0} />
          </Card>
        </Col>
        <Col xs={12} md={6}>
          <Card loading={loadingStats}>
            <Statistic title="Lần sinh content" value={stats?.contentGenerations || 0} />
          </Card>
        </Col>
      </Row>

      <Card style={{ marginBottom: 24 }}>
        <Space wrap align="start" style={{ width: '100%', marginBottom: 12 }}>
          <div style={{ flex: '1 1 360px', minWidth: 280, maxWidth: 560 }}>
            <Input
              size="large"
              allowClear
              prefix={<SearchOutlined />}
              value={productSearchText}
              placeholder="Gõ: sữa rửa mặt / makeup / cerave … rồi chọn SP ở danh sách bên dưới"
              onChange={(e) => onProductSearch(e.target.value)}
              onFocus={() => {
                const t = productSearchText.trim();
                if (!t) return;
                if (suggestItems.length) setSuggestOpen(true);
                else searchProducts(t);
              }}
            />
          </div>
          <Button
            disabled={!productId}
            loading={reindex.isPending}
            onClick={() => reindex.mutate()}
          >
            Đồng bộ RAG (reindex)
          </Button>
          <Button
            type="primary"
            disabled={!productId}
            loading={analyze.isPending}
            onClick={() => analyze.mutate()}
          >
            AI phân tích sản phẩm
          </Button>
          {modeTag}
        </Space>

        {productId ? (
          <Alert
            type="success"
            showIcon
            icon={<CheckCircleFilled />}
            style={{ marginBottom: 12 }}
            message={`Đã chọn SP #${productId}: ${selectedProductLabel}`}
            action={
              <Button size="small" onClick={() => applyProductSelection(null)}>
                Đổi SP
              </Button>
            }
          />
        ) : (
          <Alert
            type="info"
            showIcon
            style={{ marginBottom: 12 }}
            message="Gõ từ khóa ở ô trên — danh sách gợi ý hiện ngay bên dưới. Bấm 1 dòng để chọn SP."
          />
        )}

        {suggestOpen && !productId && (
          <Card
            size="small"
            title={
              productSearchLoading
                ? 'Đang tìm gợi ý…'
                : `Gợi ý sản phẩm (${suggestItems.length})`
            }
            styles={{ body: { padding: suggestItems.length ? 0 : 16 } }}
          >
            {productSearchLoading ? (
              <div style={{ padding: 24, textAlign: 'center' }}>
                <Spin />
              </div>
            ) : suggestItems.length === 0 ? (
              <Typography.Text type="secondary">
                Không có gợi ý cho “{productSearchText}”. Thử: sữa rửa mặt, makeup, serum,
                cerave…
              </Typography.Text>
            ) : (
              <List
                dataSource={suggestItems}
                renderItem={(p) => (
                  <List.Item
                    key={p.id}
                    style={{ padding: '10px 16px', cursor: 'pointer' }}
                    onClick={() => applyProductSelection(p)}
                    actions={[
                      <Button key="pick" type="link" onClick={() => applyProductSelection(p)}>
                        Chọn
                      </Button>,
                    ]}
                  >
                    <List.Item.Meta
                      title={p.name}
                      description={[p.brand?.name, p.category?.name, p.sku]
                        .filter(Boolean)
                        .join(' · ')}
                    />
                  </List.Item>
                )}
              />
            )}
          </Card>
        )}
      </Card>

      <Tabs
        items={[
          {
            key: 'plan',
            label: 'Lập kế hoạch',
            children: (
              <Row gutter={24}>
                <Col xs={24} md={10}>
                  <Form
                    form={form}
                    layout="vertical"
                    initialValues={{
                      goal: 'Tăng doanh số',
                      channels: ['facebook', 'tiktok'],
                      budget: 5000000,
                      range: [dayjs(), dayjs().add(14, 'day')],
                    }}
                    onFinish={(v) => {
                      if (!productId) return message.warning('Chọn sản phẩm trước');
                      createPlan.mutate(v);
                    }}
                  >
                    <Form.Item name="name" label="Tên chiến dịch">
                      <Input placeholder="VD: Ra mắt serum tháng 10" />
                    </Form.Item>
                    <Form.Item name="goal" label="Mục tiêu" rules={[{ required: true }]}>
                      <Select
                        options={[
                          { value: 'Tăng doanh số', label: 'Tăng doanh số' },
                          { value: 'Nhận diện thương hiệu', label: 'Nhận diện thương hiệu' },
                          { value: 'Ra mắt sản phẩm', label: 'Ra mắt sản phẩm' },
                        ]}
                      />
                    </Form.Item>
                    <Form.Item name="targetAudience" label="Khách hàng mục tiêu">
                      <Input.TextArea rows={2} placeholder="Nữ 18-35, da dầu mụn..." />
                    </Form.Item>
                    <Form.Item name="budget" label="Ngân sách (VND)">
                      <InputNumber style={{ width: '100%' }} min={0} />
                    </Form.Item>
                    <Form.Item name="range" label="Thời gian">
                      <DatePicker.RangePicker style={{ width: '100%' }} />
                    </Form.Item>
                    <Form.Item name="channels" label="Kênh">
                      <Select
                        mode="multiple"
                        options={[
                          { value: 'facebook', label: 'Facebook' },
                          { value: 'tiktok', label: 'TikTok' },
                        ]}
                      />
                    </Form.Item>
                    <Button type="primary" htmlType="submit" loading={createPlan.isPending} block>
                      AI lập kế hoạch
                    </Button>
                  </Form>
                </Col>
                <Col xs={24} md={14}>
                  {createPlan.isPending && <Spin />}
                  {plan?.result && (
                    <Card
                      title="Kết quả kế hoạch"
                      extra={
                        <ResultMeta
                          model={plan.model}
                          ragUsed={plan.ragUsed}
                          source={plan.source}
                          fallback={plan.fallback}
                          fallbackReason={plan.fallbackReason}
                        />
                      }
                    >
                      <Typography.Paragraph>
                        <strong>SMART:</strong> {plan.result.smartGoal}
                      </Typography.Paragraph>
                      <Typography.Paragraph>
                        <strong>Persona:</strong> {plan.result.persona?.name} –{' '}
                        {plan.result.persona?.description}
                      </Typography.Paragraph>

                      {(plan.result.breakEven || plan.result.successCriteria) && (
                        <>
                          <Divider />
                          <Typography.Title level={5}>
                            Hòa vốn ads &amp; tiêu chí thành công
                          </Typography.Title>
                          <Alert
                            type="info"
                            showIcon
                            style={{ marginBottom: 12 }}
                            message="Góc nhìn performance: tiền ads hòa vốn khi biên góp × số đơn ≥ ngân sách."
                            description={
                              plan.result.economicsMeta ? (
                                <span>
                                  Giá bán {formatCurrency(plan.result.economicsMeta.unitPrice)} −
                                  giá nhập {formatCurrency(plan.result.economicsMeta.unitCost)} ={' '}
                                  <strong>
                                    biên góp {formatCurrency(plan.result.economicsMeta.unitMargin)}
                                  </strong>
                                  /SP · Ngân sách ads{' '}
                                  {formatCurrency(plan.result.economicsMeta.adBudget)}
                                </span>
                              ) : null
                            }
                          />
                          <Row gutter={[12, 12]} style={{ marginBottom: 12 }}>
                            <Col xs={24} sm={12}>
                              <Card size="small" title="Điểm hòa vốn">
                                <Statistic
                                  title="Cần bán tối thiểu"
                                  value={
                                    plan.result.breakEven?.unitsToBreakEven ?? '—'
                                  }
                                  suffix="SP"
                                  valueStyle={{ color: '#8B5E3C' }}
                                />
                                <Typography.Paragraph
                                  type="secondary"
                                  style={{ marginTop: 8, marginBottom: 0 }}
                                >
                                  {plan.result.breakEven?.interpretation ||
                                    plan.result.breakEven?.formula}
                                </Typography.Paragraph>
                                {plan.result.breakEven?.revenueAtBreakEven != null && (
                                  <Typography.Text>
                                    Doanh thu tại hòa vốn:{' '}
                                    <strong>
                                      {formatCurrency(
                                        plan.result.breakEven.revenueAtBreakEven,
                                      )}
                                    </strong>
                                  </Typography.Text>
                                )}
                                {plan.result.breakEven?.expertTip && (
                                  <Typography.Paragraph
                                    style={{ marginTop: 8, marginBottom: 0 }}
                                  >
                                    <em>{plan.result.breakEven.expertTip}</em>
                                  </Typography.Paragraph>
                                )}
                              </Card>
                            </Col>
                            <Col xs={24} sm={12}>
                              <Card size="small" title="Khi nào = thành công?">
                                <Statistic
                                  title="Đơn tối thiểu (thành công)"
                                  value={
                                    plan.result.successCriteria?.minUnitsSold ?? '—'
                                  }
                                  suffix="SP"
                                  valueStyle={{ color: '#2F6B4F' }}
                                />
                                <Typography.Paragraph
                                  style={{ marginTop: 8, marginBottom: 4 }}
                                >
                                  Reach ads tối thiểu:{' '}
                                  <strong>
                                    {plan.result.successCriteria?.minAdReach != null
                                      ? `${Number(
                                          plan.result.successCriteria.minAdReach,
                                        ).toLocaleString('vi-VN')}+ người`
                                      : '—'}
                                  </strong>
                                </Typography.Paragraph>
                                <Typography.Paragraph style={{ marginBottom: 4 }}>
                                  Impressions tối thiểu:{' '}
                                  <strong>
                                    {plan.result.successCriteria?.minAdImpressions !=
                                    null
                                      ? Number(
                                          plan.result.successCriteria.minAdImpressions,
                                        ).toLocaleString('vi-VN')
                                      : '—'}
                                  </strong>
                                </Typography.Paragraph>
                                <Typography.Paragraph style={{ marginBottom: 4 }}>
                                  Reach / bài content tối thiểu:{' '}
                                  <strong>
                                    {plan.result.successCriteria
                                      ?.minContentReachPerPost != null
                                      ? `${Number(
                                          plan.result.successCriteria
                                            .minContentReachPerPost,
                                        ).toLocaleString('vi-VN')}+`
                                      : '—'}
                                  </strong>
                                </Typography.Paragraph>
                                <Typography.Paragraph
                                  type="secondary"
                                  style={{ marginBottom: 0 }}
                                >
                                  {plan.result.successCriteria?.interpretation ||
                                    plan.result.successCriteria?.successRule}
                                </Typography.Paragraph>
                                {plan.result.successCriteria?.expertTip && (
                                  <Typography.Paragraph
                                    style={{ marginTop: 8, marginBottom: 0 }}
                                  >
                                    <em>{plan.result.successCriteria.expertTip}</em>
                                  </Typography.Paragraph>
                                )}
                              </Card>
                            </Col>
                          </Row>
                          {plan.result.economicsMeta?.assumptions && (
                            <Typography.Paragraph type="secondary" style={{ fontSize: 12 }}>
                              Giả định funnel: CTR{' '}
                              {plan.result.economicsMeta.assumptions.adCtrPercent}% ·
                              CVR site{' '}
                              {plan.result.economicsMeta.assumptions.siteCvrPercent}% ·
                              CPM ~{' '}
                              {formatCurrency(
                                plan.result.economicsMeta.assumptions.avgCpmVnd,
                              )}
                              /1000 · thành công = ×
                              {plan.result.economicsMeta.assumptions.successMultiplier} hòa
                              vốn. {plan.result.economicsMeta.assumptions.note}
                            </Typography.Paragraph>
                          )}
                          {plan.result.successCriteria?.budgetNote && (
                            <Alert
                              type={
                                plan.result.successCriteria.budgetFeasible
                                  ? 'success'
                                  : 'warning'
                              }
                              showIcon
                              style={{ marginBottom: 8 }}
                              message={plan.result.successCriteria.budgetNote}
                            />
                          )}
                          {(plan.result.riskNotes || []).length > 0 && (
                            <List
                              size="small"
                              header={<Typography.Text strong>Lưu ý rủi ro</Typography.Text>}
                              dataSource={plan.result.riskNotes}
                              renderItem={(t) => <List.Item>• {t}</List.Item>}
                            />
                          )}
                        </>
                      )}

                      <Divider />
                      <Typography.Title level={5}>Phân bổ ngân sách</Typography.Title>
                      <div style={{ width: '100%', height: 220 }}>
                        <ResponsiveContainer>
                          <PieChart>
                            <Pie data={budgetChart} dataKey="value" nameKey="name" label>
                              {budgetChart.map((_, i) => (
                                <Cell key={i} fill={COLORS[i % COLORS.length]} />
                              ))}
                            </Pie>
                            <Tooltip formatter={(v) => formatCurrency(v)} />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                      <Typography.Title level={5}>Lịch nội dung</Typography.Title>
                      <Table
                        size="small"
                        pagination={false}
                        rowKey={(r, i) => i}
                        dataSource={plan.result.contentCalendar || []}
                        columns={[
                          { title: 'Ngày', dataIndex: 'date' },
                          { title: 'Kênh', dataIndex: 'channel' },
                          { title: 'Chủ đề', dataIndex: 'topic' },
                        ]}
                      />
                      <Typography.Title level={5} style={{ marginTop: 16 }}>
                        KPI
                      </Typography.Title>
                      <List
                        size="small"
                        dataSource={plan.result.kpis || []}
                        renderItem={(item) => (
                          <List.Item>
                            {item.name}: <strong>{item.target}</strong>
                          </List.Item>
                        )}
                      />
                    </Card>
                  )}
                </Col>
              </Row>
            ),
          },
          {
            key: 'analysis',
            label: 'Phân tích sản phẩm',
            children: analysis?.result ? (
              <Card
                title="Kết quả phân tích"
                extra={
                  <ResultMeta
                    model={analysis.model}
                    ragUsed={analysis.ragUsed}
                    source={analysis.source}
                    fallback={analysis.fallback}
                    fallbackReason={analysis.fallbackReason}
                  />
                }
              >
                <Typography.Paragraph>{analysis.result.summary}</Typography.Paragraph>
                <Row gutter={16}>
                  <Col span={12}>
                    <Typography.Title level={5}>Điểm mạnh</Typography.Title>
                    <ul>
                      {(analysis.result.strengths || []).map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ul>
                  </Col>
                  <Col span={12}>
                    <Typography.Title level={5}>Điểm yếu</Typography.Title>
                    <ul>
                      {(analysis.result.weaknesses || []).map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ul>
                  </Col>
                </Row>
                <Typography.Paragraph>
                  <strong>USP:</strong> {analysis.result.usp}
                </Typography.Paragraph>
                <Typography.Paragraph>
                  <strong>Khách mục tiêu:</strong>{' '}
                  {analysis.result.targetCustomer?.ageRange} ·{' '}
                  {analysis.result.targetCustomer?.gender}
                </Typography.Paragraph>
                {analysis.groundedness != null && (
                  <Typography.Text type="secondary">
                    Groundedness: {analysis.groundedness}% · RAG {analysis.ragUsed}{' '}
                    chunk
                  </Typography.Text>
                )}
              </Card>
            ) : (
              <Typography.Text type="secondary">
                Chọn sản phẩm và bấm “AI phân tích sản phẩm”
              </Typography.Text>
            ),
          },
          {
            key: 'content',
            label: 'Sinh nội dung',
            children: (
              <Row gutter={24}>
                <Col xs={24} md={8}>
                  <Form
                    form={contentForm}
                    layout="vertical"
                    initialValues={{ channel: 'facebook', tone: 'thân thiện' }}
                    onFinish={(v) => {
                      if (!productId) return message.warning('Chọn sản phẩm trước');
                      genContent.mutate(v);
                    }}
                  >
                    <Form.Item name="channel" label="Kênh" rules={[{ required: true }]}>
                      <Select
                        options={[
                          { value: 'facebook', label: 'Facebook' },
                          { value: 'tiktok', label: 'TikTok' },
                        ]}
                      />
                    </Form.Item>
                    <Form.Item name="tone" label="Giọng văn">
                      <Select
                        options={[
                          { value: 'thân thiện', label: 'Thân thiện' },
                          { value: 'chuyên nghiệp', label: 'Chuyên nghiệp' },
                          { value: 'sang trọng', label: 'Sang trọng' },
                          { value: 'vui vẻ', label: 'Vui vẻ' },
                        ]}
                      />
                    </Form.Item>
                    <Form.Item name="audience" label="Khách mục tiêu">
                      <Input />
                    </Form.Item>
                    <Button type="primary" htmlType="submit" loading={genContent.isPending} block>
                      AI sinh nội dung
                    </Button>
                  </Form>
                </Col>
                <Col xs={24} md={16}>
                  {contents && (
                    <div style={{ marginBottom: 12 }}>
                      <ResultMeta
                        model={contents.model}
                        ragUsed={contents.ragUsed}
                        source={contents.source}
                        fallback={contents.fallback}
                        fallbackReason={contents.fallbackReason}
                      />
                      <Alert
                        type="info"
                        showIcon
                        style={{ marginTop: 8 }}
                        message="Bấm «Lưu» trên từng phiên bản để tăng «Nội dung đã lưu» và xem lại ở tab Lịch sử."
                      />
                    </div>
                  )}
                  {!contents && (
                    <Typography.Paragraph type="secondary">
                      Chọn sản phẩm → điền form → AI sinh nội dung. Sau đó bấm Lưu từng phiên bản.
                    </Typography.Paragraph>
                  )}
                  {(contents?.result?.versions || []).map((v, idx) => (
                    <Card
                      key={idx}
                      title={`Phiên bản ${idx + 1}`}
                      style={{ marginBottom: 16 }}
                      extra={
                        <Button
                          size="small"
                          loading={saveContent.isPending}
                          onClick={() =>
                            saveContent.mutate({
                              campaignId,
                              channel: contentForm.getFieldValue('channel') || 'facebook',
                              title: v.title,
                              body: `${v.body}\n\nCTA: ${v.cta || ''}${
                                v.hook ? `\nHook: ${v.hook}` : ''
                              }${v.scenes?.length ? `\nCảnh: ${v.scenes.join(' → ')}` : ''}`,
                              hashtags: v.hashtags,
                              status: 'draft',
                            })
                          }
                        >
                          Lưu
                        </Button>
                      }
                    >
                      <Typography.Title level={5}>{v.title}</Typography.Title>
                      <Typography.Paragraph style={{ whiteSpace: 'pre-wrap' }}>
                        {v.body}
                      </Typography.Paragraph>
                      {v.cta && (
                        <Typography.Paragraph>
                          <strong>CTA:</strong> {v.cta}
                        </Typography.Paragraph>
                      )}
                      {v.hook && (
                        <Typography.Paragraph>
                          <strong>Hook:</strong> {v.hook}
                        </Typography.Paragraph>
                      )}
                      {v.hashtags?.length > 0 && (
                        <Space wrap>
                          {v.hashtags.map((h) => (
                            <Tag key={h}>{h}</Tag>
                          ))}
                        </Space>
                      )}
                    </Card>
                  ))}
                </Col>
              </Row>
            ),
          },
          {
            key: 'assets',
            label: 'Voucher & Banner',
            children: (
              <>
                <Typography.Paragraph type="secondary">
                  AI đề xuất mã giảm giá + banner homepage dựa trên sản phẩm và kế
                  hoạch chiến dịch (nếu đã lập). Có thể bấm tạo thật vào mục Voucher /
                  Banner.
                </Typography.Paragraph>
                <Space wrap style={{ marginBottom: 16 }}>
                  <Button
                    type="primary"
                    disabled={!productId}
                    loading={suggestAssets.isPending}
                    onClick={() => {
                      if (!productId) return message.warning('Chọn sản phẩm trước');
                      suggestAssets.mutate();
                    }}
                  >
                    AI gợi ý voucher & banner
                  </Button>
                  {assets?.model && <Tag>{assets.model}</Tag>}
                </Space>
                {assets?.notes && (
                  <Typography.Paragraph>
                    <strong>Ghi chú:</strong> {assets.notes}
                  </Typography.Paragraph>
                )}
                <Typography.Title level={5}>Voucher đề xuất</Typography.Title>
                <Table
                  rowKey={(r) => r.code}
                  size="small"
                  pagination={false}
                  dataSource={assets?.vouchers || []}
                  style={{ marginBottom: 24 }}
                  columns={[
                    { title: 'Mã', dataIndex: 'code' },
                    {
                      title: 'Loại',
                      dataIndex: 'type',
                      render: (t) => (t === 'fixed' ? 'Số tiền' : '%'),
                    },
                    {
                      title: 'Giá trị',
                      dataIndex: 'value',
                      render: (v, row) =>
                        row.type === 'fixed'
                          ? formatCurrency(v)
                          : `${v}%`,
                    },
                    {
                      title: 'Đơn tối thiểu',
                      dataIndex: 'minOrder',
                      render: (v) => formatCurrency(v),
                    },
                    {
                      title: 'Hiệu lực',
                      dataIndex: 'daysValid',
                      render: (d) => `${d} ngày`,
                    },
                    {
                      title: 'Lý do',
                      dataIndex: 'rationale',
                      ellipsis: true,
                    },
                    {
                      title: '',
                      render: (_, row) => (
                        <Button
                          size="small"
                          type="primary"
                          loading={applyVoucher.isPending}
                          onClick={() => applyVoucher.mutate(row)}
                        >
                          Tạo voucher
                        </Button>
                      ),
                    },
                  ]}
                />
                <Typography.Title level={5}>Banner đề xuất</Typography.Title>
                <Row gutter={[16, 16]}>
                  {(assets?.banners || []).map((b, i) => (
                    <Col xs={24} md={12} key={i}>
                      <Card
                        cover={
                          <img
                            alt={b.title}
                            src={b.imageUrl || '/placeholder-product.svg'}
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = '/placeholder-product.svg';
                            }}
                            style={{ height: 140, objectFit: 'cover' }}
                          />
                        }
                        actions={[
                          <Button
                            key="apply"
                            type="link"
                            loading={applyBanner.isPending}
                            onClick={() => applyBanner.mutate(b)}
                          >
                            Tạo banner
                          </Button>,
                        ]}
                      >
                        <Card.Meta
                          title={b.title}
                          description={
                            <>
                              <div>{b.subtitle}</div>
                              <div style={{ marginTop: 8 }}>
                                CTA: {b.ctaLabel} → <code>{b.link}</code>
                              </div>
                              <Typography.Text type="secondary">
                                {b.rationale}
                              </Typography.Text>
                            </>
                          }
                        />
                      </Card>
                    </Col>
                  ))}
                </Row>
              </>
            ),
          },
          {
            key: 'compare',
            label: 'So sánh RAG',
            children: (
              <>
                <Alert
                  type="info"
                  showIcon
                  style={{ marginBottom: 16 }}
                  message="Chức năng này trả lời 1 câu: «AI đọc dữ liệu cửa hàng có tốt hơn khi bật RAG không?»"
                  description={
                    <>
                      Hệ thống phân tích cùng sản phẩm <strong>hai lần</strong>: một lần
                      có tài liệu nội bộ (RAG), một lần không. Cột cao hơn = AI nhắc đúng
                      tên / brand / thành phần của SP nhiều hơn. Không phải bước bán hàng
                      hàng ngày — dùng khi demo đồ án hoặc kiểm tra chất lượng AI.
                    </>
                  }
                />

                <Card size="small" style={{ marginBottom: 16 }}>
                  <Space wrap style={{ marginBottom: 12 }} align="center">
                    <Typography.Text strong>Chọn sản phẩm để test:</Typography.Text>
                    <Select
                      style={{ width: 260 }}
                      value={compareMode}
                      disabled={runCompare.isPending}
                      onChange={(v) => setCompareMode(v)}
                      options={[
                        { value: 'auto', label: 'Tự động — top bán chạy' },
                        { value: 'manual', label: 'Tự chọn từng SP' },
                      ]}
                    />
                    {compareMode === 'auto' ? (
                      <InputNumber
                        min={3}
                        max={15}
                        value={compareLimit}
                        onChange={(v) => setCompareLimit(v || 5)}
                        addonBefore="Số SP"
                        disabled={runCompare.isPending}
                      />
                    ) : null}
                  </Space>
                  {compareMode === 'manual' ? (
                    <div style={{ marginBottom: 12, maxWidth: 720 }}>
                      <Select
                        mode="multiple"
                        allowClear
                        showSearch
                        filterOption={false}
                        placeholder="Gõ tên SP rồi chọn (tối đa 15)"
                        style={{ width: '100%' }}
                        value={compareProductIds}
                        disabled={runCompare.isPending}
                        loading={compareSearchLoading}
                        options={compareProductOptions}
                        onSearch={(v) => searchCompareProducts(v)}
                        onChange={(ids) => setCompareProductIds(ids)}
                        maxTagCount="responsive"
                      />
                      <Typography.Text
                        type="secondary"
                        style={{ display: 'block', marginTop: 8 }}
                      >
                        Đã chọn {compareProductIds.length}/15
                        {productId && !compareProductIds.includes(productId) ? (
                          <>
                            {' · '}
                            <Button
                              type="link"
                              size="small"
                              style={{ padding: 0 }}
                              disabled={runCompare.isPending}
                              onClick={() => {
                                const id = productId;
                                setCompareProductIds((prev) =>
                                  prev.includes(id) ? prev : [...prev, id],
                                );
                                if (
                                  selectedProductLabel &&
                                  !compareProductOptions.some((o) => o.value === id)
                                ) {
                                  setCompareProductOptions((prev) => [
                                    ...prev,
                                    {
                                      value: id,
                                      label: `#${id} · ${selectedProductLabel}`,
                                    },
                                  ]);
                                }
                              }}
                            >
                              Thêm SP đang chọn phía trên (#{productId})
                            </Button>
                          </>
                        ) : null}
                      </Typography.Text>
                    </div>
                  ) : null}
                  <Space wrap align="center">
                    <Space>
                      <Switch
                        checked={compareReindex}
                        onChange={setCompareReindex}
                        disabled={runCompare.isPending}
                      />
                      <Typography.Text type="secondary">
                        Đồng bộ lại dữ liệu AI trước khi test (chậm hơn)
                      </Typography.Text>
                    </Space>
                    <Button
                      type="primary"
                      loading={runCompare.isPending}
                      onClick={() => runCompare.mutate()}
                    >
                      Chạy so sánh trực quan
                    </Button>
                  </Space>
                </Card>

                {runCompare.isPending && (
                  <Alert
                    type="warning"
                    showIcon
                    style={{ marginBottom: 16 }}
                    message={`Đang test ${
                      compareMode === 'manual'
                        ? compareProductIds.length
                        : compareLimit
                    } sản phẩm…`}
                    description="Mỗi SP gọi AI 2 lần. Đừng F5 — thường 1–3 phút với 5 SP. Biểu đồ sẽ hiện khi xong."
                  />
                )}

                {compareVerdict && compare?.summary && (
                  <>
                    <Alert
                      type={compareVerdict.tone}
                      showIcon
                      icon={
                        compareVerdict.tone === 'success' ? (
                          <TrophyOutlined />
                        ) : undefined
                      }
                      style={{ marginBottom: 16 }}
                      message={compareVerdict.headline}
                      description={compareVerdict.detail}
                    />

                    <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
                      <Col xs={24} md={8}>
                        <Card>
                          <Statistic
                            title="Độ bám data trung bình — CÓ RAG"
                            value={compare.summary.avgGroundednessWithRag}
                            suffix="%"
                            valueStyle={{ color: '#2F6B4F' }}
                          />
                          <Typography.Text type="secondary">
                            AI được đọc tài liệu sản phẩm trong cửa hàng
                          </Typography.Text>
                        </Card>
                      </Col>
                      <Col xs={24} md={8}>
                        <Card>
                          <Statistic
                            title="Độ bám data trung bình — KHÔNG RAG"
                            value={compare.summary.avgGroundednessWithoutRag}
                            suffix="%"
                            valueStyle={{ color: '#8B5E3C' }}
                          />
                          <Typography.Text type="secondary">
                            AI chỉ dựa kiến thức chung, không đọc DB
                          </Typography.Text>
                        </Card>
                      </Col>
                      <Col xs={24} md={8}>
                        <Card>
                          <Statistic
                            title="RAG thắng bao nhiêu SP?"
                            value={compare.summary.ragWins}
                            suffix={`/ ${compare.summary.productCount}`}
                            valueStyle={{ color: '#2F6B4F' }}
                          />
                          <Typography.Text type="secondary">
                            {compareVerdict.delta >= 0
                              ? `Chênh lệch TB: +${compareVerdict.delta} điểm %`
                              : `Chênh lệch TB: ${compareVerdict.delta} điểm %`}
                          </Typography.Text>
                        </Card>
                      </Col>
                    </Row>

                    <Card
                      title="Biểu đồ: cột nào cao hơn = AI nhắc đúng thông tin SP nhiều hơn"
                      style={{ marginBottom: 16 }}
                    >
                      <div style={{ width: '100%', height: 320 }}>
                        <ResponsiveContainer>
                          <BarChart
                            data={compareChartData}
                            margin={{ top: 8, right: 8, left: 0, bottom: 48 }}
                          >
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis
                              dataKey="name"
                              interval={0}
                              angle={-25}
                              textAnchor="end"
                              height={70}
                              tick={{ fontSize: 11 }}
                            />
                            <YAxis
                              domain={[0, 100]}
                              tickFormatter={(v) => `${v}%`}
                              width={42}
                            />
                            <Tooltip
                              formatter={(value, key) => [`${value}%`, key]}
                              labelFormatter={(_, payload) =>
                                payload?.[0]?.payload?.fullName || ''
                              }
                            />
                            <Legend />
                            <Bar
                              dataKey="Có RAG"
                              fill="#2F6B4F"
                              radius={[4, 4, 0, 0]}
                              maxBarSize={48}
                            />
                            <Bar
                              dataKey="Không RAG"
                              fill="#C4A574"
                              radius={[4, 4, 0, 0]}
                              maxBarSize={48}
                            />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                      <Typography.Paragraph
                        type="secondary"
                        style={{ marginBottom: 0, marginTop: 8 }}
                      >
                        Xanh đậm = có RAG · Be = không RAG. Nhìn nhanh: nếu xanh cao hơn
                        be ở hầu hết cột → RAG đang giúp.
                      </Typography.Paragraph>
                    </Card>

                    <Typography.Title level={5} style={{ marginTop: 8 }}>
                      Từng sản phẩm (thanh tiến độ)
                    </Typography.Title>
                    <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
                      {(compare.rows || []).map((r) => {
                        const withG = r.withRag?.groundedness || 0;
                        const withoutG = r.withoutRag?.groundedness || 0;
                        const ragWins = r.winner === 'with_rag';
                        return (
                          <Col xs={24} md={12} key={r.productId}>
                            <Card
                              size="small"
                              title={
                                <Space wrap>
                                  <Typography.Text strong>
                                    {r.productName}
                                  </Typography.Text>
                                  {r.brand ? <Tag>{r.brand}</Tag> : null}
                                  <Tag color={ragWins ? 'success' : 'default'}>
                                    {ragWins ? 'RAG tốt hơn' : 'Không RAG tốt hơn'}
                                  </Tag>
                                </Space>
                              }
                            >
                              <div style={{ marginBottom: 10 }}>
                                <Space
                                  style={{
                                    width: '100%',
                                    justifyContent: 'space-between',
                                  }}
                                >
                                  <Typography.Text>Có RAG</Typography.Text>
                                  <Typography.Text strong>{withG}%</Typography.Text>
                                </Space>
                                <Progress
                                  percent={withG}
                                  showInfo={false}
                                  strokeColor="#2F6B4F"
                                />
                              </div>
                              <div style={{ marginBottom: 8 }}>
                                <Space
                                  style={{
                                    width: '100%',
                                    justifyContent: 'space-between',
                                  }}
                                >
                                  <Typography.Text>Không RAG</Typography.Text>
                                  <Typography.Text strong>{withoutG}%</Typography.Text>
                                </Space>
                                <Progress
                                  percent={withoutG}
                                  showInfo={false}
                                  strokeColor="#C4A574"
                                />
                              </div>
                              <Typography.Text type="secondary">
                                {ragWins
                                  ? `RAG bám data hơn ${Math.abs(r.deltaGroundedness || 0)} điểm %`
                                  : `Không RAG cao hơn ${Math.abs(r.deltaGroundedness || 0)} điểm %`}
                                {r.withRag?.ragUsed != null
                                  ? ` · lấy ${r.withRag.ragUsed} đoạn tài liệu`
                                  : ''}
                              </Typography.Text>
                              {(r.withRag?.summary || r.withoutRag?.summary) && (
                                <Collapse
                                  ghost
                                  size="small"
                                  style={{ marginTop: 4 }}
                                  items={[
                                    {
                                      key: 'sum',
                                      label: 'Xem tóm tắt AI (tuỳ chọn)',
                                      children: (
                                        <Space
                                          direction="vertical"
                                          size={8}
                                          style={{ width: '100%' }}
                                        >
                                          {r.withRag?.summary ? (
                                            <Typography.Paragraph
                                              style={{ marginBottom: 0 }}
                                            >
                                              <Tag color="green">Có RAG</Tag>{' '}
                                              {r.withRag.summary}
                                            </Typography.Paragraph>
                                          ) : null}
                                          {r.withoutRag?.summary ? (
                                            <Typography.Paragraph
                                              style={{ marginBottom: 0 }}
                                            >
                                              <Tag>Không RAG</Tag>{' '}
                                              {r.withoutRag.summary}
                                            </Typography.Paragraph>
                                          ) : null}
                                        </Space>
                                      ),
                                    },
                                  ]}
                                />
                              )}
                            </Card>
                          </Col>
                        );
                      })}
                    </Row>

                    <Collapse
                      items={[
                        {
                          key: 'tech',
                          label: 'Bảng số liệu kỹ thuật (cho báo cáo / hội đồng)',
                          children: (
                            <Table
                              rowKey="productId"
                              size="small"
                              pagination={false}
                              dataSource={compare.rows || []}
                              scroll={{ x: 900 }}
                              columns={[
                                {
                                  title: 'Sản phẩm',
                                  dataIndex: 'productName',
                                  width: 200,
                                },
                                { title: 'Brand', dataIndex: 'brand', width: 110 },
                                {
                                  title: 'Số đoạn RAG',
                                  dataIndex: ['withRag', 'ragUsed'],
                                  width: 100,
                                },
                                {
                                  title: 'Độ bám +RAG',
                                  dataIndex: ['withRag', 'groundedness'],
                                  width: 110,
                                  render: (v) => `${v}%`,
                                },
                                {
                                  title: 'Độ bám no-RAG',
                                  dataIndex: ['withoutRag', 'groundedness'],
                                  width: 120,
                                  render: (v) => `${v}%`,
                                },
                                {
                                  title: 'Chênh lệch',
                                  dataIndex: 'deltaGroundedness',
                                  width: 100,
                                  render: (v) => (
                                    <Tag color={v >= 0 ? 'green' : 'red'}>
                                      {v >= 0 ? `+${v}` : v}
                                    </Tag>
                                  ),
                                },
                                {
                                  title: 'Thắng',
                                  dataIndex: 'winner',
                                  width: 90,
                                  render: (v) =>
                                    v === 'with_rag' ? (
                                      <Tag color="green">RAG</Tag>
                                    ) : (
                                      <Tag>No-RAG</Tag>
                                    ),
                                },
                                {
                                  title: 'Model',
                                  dataIndex: ['withRag', 'model'],
                                  width: 120,
                                },
                              ]}
                            />
                          ),
                        },
                      ]}
                    />
                  </>
                )}

                {!compare?.summary && !runCompare.isPending ? (
                  <Typography.Paragraph type="secondary">
                    Chưa có kết quả. Chọn số SP (hoặc tự chọn SP) rồi bấm{' '}
                    <strong>Chạy so sánh trực quan</strong>.
                  </Typography.Paragraph>
                ) : null}
              </>
            ),
          },
          {
            key: 'history',
            label: 'Lịch sử & chiến dịch',
            children: (
              <>
                <Typography.Title level={5}>Nội dung đã lưu</Typography.Title>
                <Table
                  rowKey="id"
                  size="small"
                  dataSource={savedContents?.items || []}
                  locale={{
                    emptyText:
                      'Chưa lưu nội dung nào — tab Sinh nội dung → bấm Lưu trên phiên bản',
                  }}
                  columns={[
                    { title: 'Kênh', dataIndex: 'channel', width: 100 },
                    {
                      title: 'Tiêu đề',
                      dataIndex: 'title',
                      ellipsis: true,
                      render: (v) => v || '—',
                    },
                    {
                      title: 'Chiến dịch',
                      dataIndex: ['campaign', 'name'],
                      render: (v) => v || '—',
                    },
                    {
                      title: 'Trạng thái',
                      dataIndex: 'status',
                      width: 100,
                      render: (s) => (
                        <Tag color={s === 'approved' ? 'green' : 'default'}>{s}</Tag>
                      ),
                    },
                    {
                      title: 'Cập nhật',
                      dataIndex: 'updatedAt',
                      width: 160,
                      render: (v) => new Date(v).toLocaleString('vi-VN'),
                    },
                  ]}
                  style={{ marginBottom: 24 }}
                />
                <Typography.Title level={5}>Chiến dịch</Typography.Title>
                <Table
                  rowKey="id"
                  size="small"
                  dataSource={campaigns?.items || []}
                  columns={[
                    { title: 'Tên', dataIndex: 'name' },
                    { title: 'Sản phẩm', dataIndex: ['product', 'name'] },
                    { title: 'Mục tiêu', dataIndex: 'goal' },
                    {
                      title: 'Ngân sách',
                      dataIndex: 'budget',
                      render: (v) => (v != null ? formatCurrency(v) : '—'),
                    },
                    {
                      title: 'Ngày tạo',
                      dataIndex: 'createdAt',
                      render: (v) => new Date(v).toLocaleString('vi-VN'),
                    },
                  ]}
                  style={{ marginBottom: 24 }}
                />
                <Typography.Title level={5}>Lịch sử AI</Typography.Title>
                <Table
                  rowKey="id"
                  size="small"
                  dataSource={history?.items || []}
                  columns={[
                    { title: 'Loại', dataIndex: 'type' },
                    { title: 'Model', dataIndex: 'modelName' },
                    {
                      title: 'Thời gian',
                      dataIndex: 'createdAt',
                      render: (v) => new Date(v).toLocaleString('vi-VN'),
                    },
                  ]}
                />
              </>
            ),
          },
        ]}
      />
    </div>
  );
}
