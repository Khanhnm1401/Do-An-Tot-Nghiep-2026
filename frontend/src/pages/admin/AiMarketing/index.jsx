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
} from 'antd';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useMemo, useState } from 'react';
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import dayjs from 'dayjs';
import { useSearchParams } from 'react-router-dom';
import { DownloadOutlined, FileMarkdownOutlined } from '@ant-design/icons';
import { marketingApi } from '../../../api/admin/marketing.api';
import { adminProductApi } from '../../../api/product.api';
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
  const [compareLimit, setCompareLimit] = useState(15);
  const [assets, setAssets] = useState(null);
  const [lastCallMeta, setLastCallMeta] = useState(null);
  const [form] = Form.useForm();
  const [contentForm] = Form.useForm();
  const qc = useQueryClient();

  useEffect(() => {
    const fromUrl = Number(searchParams.get('productId'));
    if (fromUrl && fromUrl !== productId) setProductId(fromUrl);
  }, [searchParams]); // eslint-disable-line react-hooks/exhaustive-deps

  const onSelectProduct = (id) => {
    setProductId(id);
    setAnalysis(null);
    setPlan(null);
    setContents(null);
    if (id) setSearchParams({ productId: String(id) });
    else setSearchParams({});
  };

  const { data: stats, isLoading: loadingStats } = useQuery({
    queryKey: ['ai-stats'],
    queryFn: async () => (await marketingApi.stats()).data,
  });

  const { data: aiStatus } = useQuery({
    queryKey: ['ai-status'],
    queryFn: async () => (await marketingApi.status()).data,
    refetchInterval: 60_000,
  });

  const { data: products } = useQuery({
    queryKey: ['admin-products-options'],
    queryFn: async () => (await adminProductApi.list({ limit: 100 })).data.items,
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

  const productOptions = useMemo(
    () => (products || []).map((p) => ({ value: p.id, label: p.name })),
    [products],
  );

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
      message.success('Đã lưu nội dung');
      qc.invalidateQueries({ queryKey: ['ai-stats'] });
      qc.invalidateQueries({ queryKey: ['ai-campaigns'] });
    },
    onError: (e) => message.error(e.message),
  });

  const runCompare = useMutation({
    mutationFn: () =>
      marketingApi.compareRag({
        limit: compareLimit,
        reindex: true,
      }),
    onSuccess: (res) => {
      setCompare(res.data);
      message.success(
        `Đã so sánh ${res.data?.summary?.productCount || 0} sản phẩm (RAG vs No-RAG)`,
      );
    },
    onError: (e) => message.error(e.message),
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

  const selectedProductName =
    productOptions.find((p) => p.value === productId)?.label || '';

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
          <Button
            icon={<FileMarkdownOutlined />}
            disabled={!canExport}
            onClick={onExportMd}
          >
            Xuất Markdown
          </Button>
          <Button
            type="primary"
            icon={<DownloadOutlined />}
            disabled={!canExport}
            onClick={onExportPdf}
          >
            Xuất PDF
          </Button>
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
        <Space wrap>
          <Select
            showSearch
            optionFilterProp="label"
            placeholder="Chọn sản phẩm để bắt đầu"
            style={{ width: 360 }}
            options={productOptions}
            value={productId}
            onChange={onSelectProduct}
            allowClear
          />
          <Button
            disabled={!productId}
            loading={reindex.isPending}
            onClick={() => reindex.mutate()}
            title={!productId ? 'Chọn sản phẩm trước' : undefined}
          >
            Đồng bộ RAG (reindex)
          </Button>
          <Button
            type="primary"
            disabled={!productId}
            loading={analyze.isPending}
            onClick={() => analyze.mutate()}
            title={!productId ? 'Chọn sản phẩm trước' : undefined}
          >
            AI phân tích sản phẩm
          </Button>
          {modeTag}
        </Space>
        {!productId && (
          <Alert
            type="info"
            showIcon
            style={{ marginTop: 16 }}
            message="Chọn sản phẩm ở ô bên trên để bật các nút RAG / phân tích / gợi ý voucher"
            description="Trang không bị lỗi — các nút xám là vì chưa chọn SP. Có thể mở từ Sửa sản phẩm → AI Marketing."
          />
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
                    </div>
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
                  Chạy phân tích song song <strong>có RAG</strong> và{' '}
                  <strong>không RAG</strong> trên 10–20 sản phẩm, đo groundedness
                  (% khớp token tên/brand/thành phần trong kết quả) — dùng làm bảng
                  phụ lục đồ án. Nên bật Gemini thật (
                  <code>GEMINI_API_KEY</code> + <code>AI_MOCK=false</code>) để kết
                  quả thuyết phục hơn mock.
                </Typography.Paragraph>
                <Space wrap style={{ marginBottom: 16 }}>
                  <InputNumber
                    min={5}
                    max={20}
                    value={compareLimit}
                    onChange={(v) => setCompareLimit(v || 15)}
                    addonBefore="Số SP"
                  />
                  <Button
                    type="primary"
                    loading={runCompare.isPending}
                    onClick={() => runCompare.mutate()}
                  >
                    Chạy so sánh RAG vs No-RAG
                  </Button>
                </Space>
                {runCompare.isPending && (
                  <Spin tip="Đang reindex + phân tích từng SP (có thể mất vài phút)…" />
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
