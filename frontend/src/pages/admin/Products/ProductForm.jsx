import {
  Button,
  Form,
  Input,
  InputNumber,
  Switch,
  Card,
  Upload,
  Image,
  Space,
  Modal,
  message,
  Spin,
  Typography,
} from 'antd';
import {
  CheckOutlined,
  CloseCircleFilled,
  DownOutlined,
  PlusOutlined,
  RobotOutlined,
  SearchOutlined,
} from '@ant-design/icons';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useEffect, useMemo, useRef, useState } from 'react';
import { adminProductApi } from '../../../api/product.api';
import { adminCategoryApi } from '../../../api/category.api';
import { uploadApi } from '../../../api/admin/upload.api';
import { adminBrandApi } from '../../../api/brand.api';
import { colors } from '../../../theme/tokens';

const normalizeText = (s = '') =>
  String(s)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();

/**
 * Dropdown chọn danh sách inline — không phụ thuộc portal của Ant Select
 * để tránh lỗi không mở / lệch vị trí popup trên Ant Design v6 + React 19.
 */
function InlineOptionPicker({
  value,
  onChange,
  options = [],
  placeholder = 'Chọn...',
  searchPlaceholder = 'Tìm kiếm...',
  loading = false,
  allowClear = false,
  emptyText = 'Không tìm thấy kết quả',
  footer,
}) {
  const [open, setOpen] = useState(false);
  const [keyword, setKeyword] = useState('');
  const wrapRef = useRef(null);
  const searchInputRef = useRef(null);

  const selected = useMemo(
    () => options.find((opt) => opt.value === value) || null,
    [options, value],
  );

  const filtered = useMemo(() => {
    const q = normalizeText(keyword);
    if (!q) return options;
    return options.filter((opt) => normalizeText(opt.label).includes(q));
  }, [options, keyword]);

  const closeMenu = () => {
    setOpen(false);
    setKeyword('');
  };

  const toggleMenu = () => {
    if (open) closeMenu();
    else setOpen(true);
  };

  useEffect(() => {
    if (!open) return undefined;
    const onOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        closeMenu();
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') closeMenu();
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  useEffect(() => {
    if (open) {
      setTimeout(() => searchInputRef.current?.focus(), 0);
    }
  }, [open]);

  const handleSelect = (val) => {
    onChange?.(val);
    closeMenu();
  };

  return (
    <div ref={wrapRef} style={{ position: 'relative', width: '100%' }}>
      <div
        role="combobox"
        tabIndex={0}
        aria-expanded={open}
        onClick={toggleMenu}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggleMenu();
          }
        }}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          minHeight: 38,
          padding: '6px 12px',
          background: '#fff',
          border: `1px solid ${open ? colors.dusty : colors.border}`,
          borderRadius: 10,
          cursor: 'pointer',
          boxShadow: open ? '0 0 0 3px rgba(166, 124, 109, 0.2)' : 'none',
          transition: 'border-color 0.2s, box-shadow 0.2s',
        }}
      >
        <span
          style={{
            flex: 1,
            minWidth: 0,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            color: selected ? colors.text : '#9c8c85',
          }}
        >
          {selected ? selected.label : placeholder}
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
          {allowClear && selected && (
            <CloseCircleFilled
              aria-label="Xóa lựa chọn"
              style={{ color: '#b5a59e', fontSize: 14 }}
              onClick={(e) => {
                e.stopPropagation();
                onChange?.(undefined);
              }}
            />
          )}
          <DownOutlined
            style={{
              fontSize: 12,
              color: colors.textMuted,
              transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
              transition: 'transform 0.18s ease',
            }}
          />
        </span>
      </div>

      {open && (
        <div
          role="listbox"
          style={{
            position: 'absolute',
            top: 'calc(100% + 6px)',
            left: 0,
            right: 0,
            zIndex: 1050,
            background: '#fff',
            border: `1px solid ${colors.border}`,
            borderRadius: 12,
            boxShadow: '0 10px 28px rgba(61, 44, 40, 0.14)',
            overflow: 'hidden',
          }}
        >
          <div style={{ padding: 8, borderBottom: `1px solid ${colors.border}` }}>
            <Input
              ref={searchInputRef}
              size="middle"
              allowClear
              prefix={<SearchOutlined style={{ color: colors.textMuted }} />}
              placeholder={searchPlaceholder}
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
            />
          </div>

          <div style={{ maxHeight: 240, overflowY: 'auto', padding: '4px 0' }}>
            {loading ? (
              <div style={{ padding: 20, textAlign: 'center' }}>
                <Spin size="small" />
              </div>
            ) : filtered.length === 0 ? (
              <div style={{ padding: '14px 12px', textAlign: 'center', color: colors.textMuted, fontSize: 13 }}>
                {emptyText}
              </div>
            ) : (
              filtered.map((opt) => {
                const isSelected = opt.value === value;
                return (
                  <div
                    key={opt.value}
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => handleSelect(opt.value)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 8,
                      padding: '8px 12px',
                      cursor: 'pointer',
                      fontSize: 14,
                      fontWeight: isSelected ? 600 : 400,
                      color: isSelected ? colors.dustyDeep : colors.text,
                      background: isSelected ? 'rgba(166, 124, 109, 0.14)' : 'transparent',
                    }}
                    onMouseEnter={(e) => {
                      if (!isSelected) e.currentTarget.style.background = 'rgba(166, 124, 109, 0.07)';
                    }}
                    onMouseLeave={(e) => {
                      if (!isSelected) e.currentTarget.style.background = 'transparent';
                    }}
                  >
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {opt.label}
                    </span>
                    {isSelected && <CheckOutlined style={{ color: colors.dustyDeep, fontSize: 12 }} />}
                  </div>
                );
              })
            )}
          </div>

          {typeof footer === 'function'
            ? footer({
                keyword,
                hasExactMatch: options.some(
                  (opt) => normalizeText(opt.label) === normalizeText(keyword),
                ),
                close: closeMenu,
              })
            : footer}
        </div>
      )}
    </div>
  );
}

function BrandQuickCreate({ keyword, hasExactMatch, pending, onCreate }) {
  const [name, setName] = useState('');
  const trimmedKeyword = String(keyword || '').trim();
  const trimmedName = name.trim();

  const submitName = (raw) => {
    const val = String(raw || '').trim();
    if (!val || pending) return;
    onCreate(val, () => setName(''));
  };

  return (
    <div
      style={{
        padding: 8,
        borderTop: `1px solid ${colors.border}`,
        background: colors.cream,
      }}
    >
      {trimmedKeyword && !hasExactMatch && (
        <Button
          type="dashed"
          htmlType="button"
          block
          size="small"
          icon={<PlusOutlined />}
          loading={pending}
          style={{ marginBottom: 8 }}
          onClick={() => submitName(trimmedKeyword)}
        >
          Tạo &amp; chọn thương hiệu &ldquo;{trimmedKeyword}&rdquo;
        </Button>
      )}
      <Typography.Text
        type="secondary"
        style={{ display: 'block', fontSize: 12, marginBottom: 6 }}
      >
        Tạo nhanh thương hiệu mới
      </Typography.Text>
      <Space.Compact style={{ width: '100%' }}>
        <Input
          size="middle"
          placeholder="Nhập tên thương hiệu mới (VD: YSL)..."
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              e.stopPropagation();
              submitName(name);
            }
          }}
        />
        <Button
          type="primary"
          htmlType="button"
          icon={<PlusOutlined />}
          loading={pending}
          disabled={!trimmedName}
          onClick={() => submitName(name)}
        >
          Tạo
        </Button>
      </Space.Compact>
    </div>
  );
}

export default function ProductForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [form] = Form.useForm();
  const [brandForm] = Form.useForm();
  const [fileList, setFileList] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [brandModalOpen, setBrandModalOpen] = useState(false);

  const { data: categories, isLoading: loadingCategories } = useQuery({
    queryKey: ['admin-categories'],
    queryFn: async () => (await adminCategoryApi.list()).data,
  });

  const { data: brands, isLoading: loadingBrands } = useQuery({
    queryKey: ['admin-brands'],
    queryFn: async () => (await adminBrandApi.list()).data,
  });

  const { isLoading } = useQuery({
    queryKey: ['admin-product', id],
    enabled: isEdit,
    queryFn: async () => {
      const res = await adminProductApi.getById(id);
      const p = res.data;
      form.setFieldsValue({ ...p });
      setFileList(
        (p.images || []).map((img, idx) => ({
          uid: String(img.id || idx),
          name: `image-${idx}`,
          status: 'done',
          url: img.imageUrl,
        })),
      );
      return p;
    },
  });

  const createBrand = useMutation({
    mutationFn: ({ name, logoUrl }) =>
      adminBrandApi.create({
        name: String(name || '').trim(),
        logoUrl: logoUrl ? String(logoUrl).trim() : undefined,
      }),
    onSuccess: (res) => {
      const created = res?.data;
      if (created?.id) {
        qc.setQueryData(['admin-brands'], (old = []) => {
          const exists = old.some((b) => b.id === created.id);
          const next = exists ? old : [...old, created];
          return [...next].sort((a, b) => a.name.localeCompare(b.name));
        });
        form.setFieldValue('brandId', created.id);
      }
      qc.invalidateQueries({ queryKey: ['admin-brands'] });
      qc.invalidateQueries({ queryKey: ['brands'] });
      message.success(`Đã tạo thương hiệu "${created?.name || ''}"`);
      setBrandModalOpen(false);
      brandForm.resetFields();
    },
    onError: (e) => message.error(e.message || 'Không thể tạo thương hiệu'),
  });

  const save = useMutation({
    mutationFn: (values) => {
      const imageUrls = fileList
        .map((f) => f.url || f.response?.url)
        .filter(Boolean);
      const payload = { ...values, imageUrls, imageUrl: imageUrls[0] };
      return isEdit
        ? adminProductApi.update(id, payload)
        : adminProductApi.create(payload);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-products'] });
      message.success(isEdit ? 'Đã cập nhật' : 'Đã tạo sản phẩm');
      navigate('/admin/products');
    },
    onError: (e) => message.error(e.message),
  });

  const categoryOptions = useMemo(
    () =>
      (categories || []).map((c) => ({
        value: c.id,
        label: c.parent?.name ? `${c.parent.name} › ${c.name}` : c.name,
      })),
    [categories],
  );

  const brandOptions = useMemo(
    () => (brands || []).map((b) => ({ value: b.id, label: b.name })),
    [brands],
  );

  const customUpload = async ({ file, onSuccess, onError }) => {
    try {
      setUploading(true);
      const res = await uploadApi.files(file);
      const url = res.data.url || res.data.urls?.[0];
      onSuccess({ url });
      message.success('Upload thành công');
    } catch (e) {
      onError(e);
      message.error(e.message || 'Upload thất bại');
    } finally {
      setUploading(false);
    }
  };

  if (isEdit && isLoading) return <Spin />;

  return (
    <>
      <Card
        title={isEdit ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}
        extra={
          isEdit ? (
            <Link to={`/admin/ai-marketing?productId=${id}`}>
              <Button type="primary" icon={<RobotOutlined />}>
                AI Marketing
              </Button>
            </Link>
          ) : null
        }
      >
        <Form
          form={form}
          layout="vertical"
          style={{ maxWidth: 820 }}
          onFinish={(values) => save.mutate(values)}
          initialValues={{ isActive: true, isFeatured: false, stockQuantity: 0 }}
        >
          <Form.Item name="name" label="Tên sản phẩm" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="sku" label="SKU">
            <Input placeholder="Để trống sẽ tự sinh" />
          </Form.Item>
          <Form.Item
            name="categoryId"
            label="Danh mục"
            rules={[{ required: true, message: 'Vui lòng chọn danh mục' }]}
          >
            <InlineOptionPicker
              options={categoryOptions}
              loading={loadingCategories}
              placeholder="Bấm để chọn danh mục có sẵn..."
              searchPlaceholder="Tìm nhanh danh mục..."
              emptyText="Không tìm thấy danh mục phù hợp"
            />
          </Form.Item>
          <Form.Item
            label={
              <Space size={8}>
                <span>Thương hiệu</span>
                <Button
                  type="link"
                  size="small"
                  icon={<PlusOutlined />}
                  style={{ padding: 0, height: 'auto' }}
                  onClick={() => {
                    brandForm.resetFields();
                    setBrandModalOpen(true);
                  }}
                >
                  Tạo thương hiệu mới
                </Button>
              </Space>
            }
          >
            <Form.Item name="brandId" noStyle>
              <InlineOptionPicker
                allowClear
                options={brandOptions}
                loading={loadingBrands}
                placeholder="Bấm để chọn thương hiệu có sẵn..."
                searchPlaceholder="Tìm nhanh thương hiệu (VD: YSL, CeraVe...)"
                emptyText="Chưa có thương hiệu này — bạn có thể tạo mới bên dưới"
                footer={({ keyword, hasExactMatch, close }) => (
                  <BrandQuickCreate
                    keyword={keyword}
                    hasExactMatch={hasExactMatch}
                    pending={createBrand.isPending}
                    onCreate={(brandName, resetInput) => {
                      createBrand.mutate(
                        { name: brandName },
                        {
                          onSuccess: () => {
                            resetInput();
                            close();
                          },
                        },
                      );
                    }}
                  />
                )}
              />
            </Form.Item>
          </Form.Item>
          <Form.Item
            name="costPrice"
            label="Giá nhập (giá vốn)"
            extra="Chi phí nhập 1 SP — chỉ admin thấy, dùng tính lãi = giá bán − giá nhập"
            rules={[{ required: true, message: 'Nhập giá nhập' }]}
          >
            <InputNumber style={{ width: '100%', maxWidth: 320 }} min={0} suffix="đ" />
          </Form.Item>
          <Form.Item
            name="price"
            label="Giá bán"
            extra="Giá khách thanh toán trên website"
            rules={[{ required: true, message: 'Nhập giá bán' }]}
          >
            <InputNumber style={{ width: '100%', maxWidth: 320 }} min={0} suffix="đ" />
          </Form.Item>
          <Form.Item
            name="originalPrice"
            label="Giá niêm yết (gạch ngang)"
            extra="Để trống hoặc = giá bán nếu không khuyến mãi. Hiển thị giá cũ bị gạch trên web."
          >
            <InputNumber style={{ width: '100%', maxWidth: 320 }} min={0} suffix="đ" />
          </Form.Item>
          <Form.Item
            name="stockQuantity"
            label="Tồn kho"
            extra="Đổi tồn sẽ ghi lịch sử điều chỉnh kho (Stock movements)."
          >
            <InputNumber style={{ width: '100%', maxWidth: 320 }} min={0} precision={0} />
          </Form.Item>

          <Form.Item label="Ảnh sản phẩm (upload hoặc dán URL)">
            <Upload
              listType="picture-card"
              fileList={fileList}
              customRequest={customUpload}
              multiple
              accept="image/*"
              onChange={({ fileList: next }) => {
                setFileList(
                  next.map((f) => ({
                    ...f,
                    url: f.url || f.response?.url,
                  })),
                );
              }}
              onPreview={(file) => window.open(file.url || file.thumbUrl, '_blank')}
            >
              {fileList.length >= 8 ? null : (
                <div>
                  <PlusOutlined />
                  <div style={{ marginTop: 8 }}>{uploading ? 'Đang tải...' : 'Upload'}</div>
                </div>
              )}
            </Upload>
            <Space.Compact style={{ width: '100%', maxWidth: 480, marginTop: 8 }}>
              <Input
                id="manual-image-url"
                placeholder="Hoặc dán URL ảnh rồi Enter"
                onPressEnter={(e) => {
                  const url = e.target.value.trim();
                  if (!url) return;
                  setFileList((prev) => [
                    ...prev,
                    {
                      uid: `url-${Date.now()}`,
                      name: 'url',
                      status: 'done',
                      url,
                    },
                  ]);
                  e.target.value = '';
                }}
              />
            </Space.Compact>
            {fileList[0]?.url && (
              <div style={{ marginTop: 8 }}>
                <Image src={fileList[0].url} width={80} style={{ borderRadius: 8 }} />
                <span style={{ marginLeft: 8, color: '#888' }}>Ảnh đầu = ảnh chính</span>
              </div>
            )}
          </Form.Item>

          <Form.Item name="description" label="Mô tả">
            <Input.TextArea rows={3} />
          </Form.Item>
          <Form.Item name="ingredients" label="Thành phần">
            <Input.TextArea rows={2} />
          </Form.Item>
          <Form.Item name="uses" label="Công dụng">
            <Input.TextArea rows={2} />
          </Form.Item>
          <Form.Item name="skinType" label="Loại da">
            <Input />
          </Form.Item>
          <Form.Item name="isActive" label="Hiển thị" valuePropName="checked">
            <Switch />
          </Form.Item>
          <Form.Item name="isFeatured" label="Nổi bật" valuePropName="checked">
            <Switch />
          </Form.Item>
          <Button type="primary" htmlType="submit" loading={save.isPending}>
            Lưu
          </Button>
        </Form>
      </Card>

      <Modal
        title="Tạo thương hiệu mới"
        open={brandModalOpen}
        onCancel={() => {
          setBrandModalOpen(false);
          brandForm.resetFields();
        }}
        onOk={() => brandForm.submit()}
        confirmLoading={createBrand.isPending}
        okText="Tạo thương hiệu"
        cancelText="Huỷ"
      >
        <Form
          form={brandForm}
          layout="vertical"
          onFinish={(values) => createBrand.mutate(values)}
        >
          <Form.Item
            name="name"
            label="Tên thương hiệu"
            rules={[
              { required: true, message: 'Vui lòng nhập tên thương hiệu' },
              {
                validator: (_, val) =>
                  val && String(val).trim().length > 0
                    ? Promise.resolve()
                    : Promise.reject(new Error('Tên thương hiệu không được để trống')),
              },
            ]}
          >
            <Input placeholder="VD: YSL, La Roche-Posay, CeraVe..." />
          </Form.Item>
          <Form.Item name="logoUrl" label="Logo URL (tuỳ chọn)">
            <Input placeholder="https://..." />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}
