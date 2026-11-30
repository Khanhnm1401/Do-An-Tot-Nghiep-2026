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
  Tooltip as AntTooltip,
} from 'antd';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import dayjs from 'dayjs';
import { useSearchParams } from 'react-router-dom';
import {
  CheckCircleFilled,
  DownloadOutlined,
  FileMarkdownOutlined,
  SearchOutlined,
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

  const runCompare = useMutation({
    mutationFn: () =>
      marketingApi.compareRag({
        limit: compareLimit,
        reindex: compareReindex,
      }),
    onSuccess: (res) => {
      setCompare(res.data);
      message.success(
        `Đã so sánh ${res.data?.summary?.productCount || 0} sản phẩm (RAG vs No-RAG)`,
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
                <Typography.Paragraph type="secondary">
                  Phân tích lần lượt <strong>có RAG</strong> và{' '}
                  <strong>không RAG</strong>, đo groundedness (% khớp tên/brand/thành
                  phần) — bảng phụ lục đồ án. Nên để <strong>3–5 SP</strong> (mỗi SP =
                  2 lần gọi Gemini). Bảng trống khi đang chạy là bình thường, đợi
                  tới khi có số liệu tổng hợp phía trên.
                </Typography.Paragraph>
                <Alert
                  type="info"
                  showIcon
                  style={{ marginBottom: 12 }}
                  message="Không cần chọn sản phẩm ở ô trên — tab này tự lấy N SP bán chạy nhất."
                />
                <Space wrap style={{ marginBottom: 16 }} align="center">
                  <InputNumber
                    min={3}
                    max={15}
                    value={compareLimit}
                    onChange={(v) => setCompareLimit(v || 5)}
                    addonBefore="Số SP"
                  />
                  <Space>
                    <Switch
                      checked={compareReindex}
                      onChange={setCompareReindex}
                      disabled={runCompare.isPending}
                    />
                    <Typography.Text type="secondary">
                      Reindex trước (chậm hơn)
                    </Typography.Text>
                  </Space>
                  <Button
                    type="primary"
                    loading={runCompare.isPending}
                    onClick={() => runCompare.mutate()}
                  >
                    Chạy so sánh RAG vs No-RAG
                  </Button>
                </Space>
                {runCompare.isPending && (
                  <Alert
                    type="warning"
                    showIcon
                    style={{ marginBottom: 16 }}
                    message={`Đang so sánh ${compareLimit} sản phẩm…`}
                    description="Mỗi SP gọi AI 2 lần. Bảng bên dưới sẽ còn trống đến khi xong toàn bộ — đừng F5. Thường 1–3 phút với 5 SP."
                  />
                )}
                {compare?.summary && (
                  <Row gutter={16} style={{ marginBottom: 16 }}>
                    <Col xs={12} md={6}>
                      <Card>
                        <Statistic
                          title="Số SP"
                          value={compare.summary.productCount}
                        />
                      </Card>
                    </Col>
                    <Col xs={12} md={6}>
                      <Card>
                        <Statistic
                          title="TB groundedness +RAG"
                          value={compare.summary.avgGroundednessWithRag}
                          suffix="%"
                        />
                      </Card>
                    </Col>
                    <Col xs={12} md={6}>
                      <Card>
                        <Statistic
                          title="TB groundedness no-RAG"
                          value={compare.summary.avgGroundednessWithoutRag}
                          suffix="%"
                        />
                      </Card>
                    </Col>
                    <Col xs={12} md={6}>
                      <Card>
                        <Statistic
                          title="RAG thắng"
                          value={compare.summary.ragWins}
                          suffix={`/ ${compare.summary.productCount}`}
                        />
                      </Card>
                    </Col>
                  </Row>
                )}
                <Table
                  rowKey="productId"
                  size="small"
                  loading={runCompare.isPending}
                  dataSource={compare?.rows || []}
                  scroll={{ x: 960 }}
                  locale={{
                    emptyText: runCompare.isPending
                      ? 'Đang chạy… kết quả sẽ hiện khi hoàn tất'
                      : 'Chưa có dữ liệu — bấm «Chạy so sánh RAG vs No-RAG»',
                  }}
                  columns={[
                    { title: 'Sản phẩm', dataIndex: 'productName', width: 220 },
                    { title: 'Brand', dataIndex: 'brand', width: 120 },
                    {
                      title: 'Chunks RAG',
                      dataIndex: ['withRag', 'ragUsed'],
                      width: 100,
                    },
                    {
                      title: 'Grounded +RAG',
                      dataIndex: ['withRag', 'groundedness'],
                      width: 120,
                      render: (v) => `${v}%`,
                    },
                    {
                      title: 'Grounded no-RAG',
                      dataIndex: ['withoutRag', 'groundedness'],
                      width: 130,
                      render: (v) => `${v}%`,
                    },
                    {
                      title: 'Δ',
                      dataIndex: 'deltaGroundedness',
                      width: 80,
                      render: (v) => (
                        <Tag color={v >= 0 ? 'green' : 'red'}>
                          {v >= 0 ? `+${v}` : v}
                        </Tag>
                      ),
                    },
                    {
                      title: 'Thắng',
                      dataIndex: 'winner',
                      width: 100,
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
