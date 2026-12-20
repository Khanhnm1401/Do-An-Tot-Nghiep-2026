import {
  AutoComplete,
  Badge,
  Button,
  Drawer,
  Grid,
  Input,
  Menu,
  Modal,
  Typography,
  message,
} from 'antd';
import {
  ShoppingCartOutlined,
  UserOutlined,
  LogoutOutlined,
  DashboardOutlined,
  MenuOutlined,
  SearchOutlined,
  CustomerServiceOutlined,
  EnvironmentOutlined,
  PhoneOutlined,
  DownOutlined,
  HistoryOutlined,
  ShopOutlined,
  UnorderedListOutlined,
} from '@ant-design/icons';
import { Link, useNavigate } from 'react-router-dom';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '../../stores/authStore';
import { useCartStore } from '../../stores/cartStore';
import { productApi } from '../../api/product.api';
import { categoryApi } from '../../api/category.api';
import axiosClient from '../../api/axiosClient';
import { colors } from '../../theme/tokens';
import { formatCurrency } from '../../utils/formatCurrency';
import { mainProductImage, onMediaError } from '../../utils/mediaUrl';

const { useBreakpoint } = Grid;

/** Chỉ gắn children khi có danh mục con — tránh SubMenu rỗng (không click được). */
function buildNavItems(categories = []) {
  return [
    { key: 'all', label: 'Tất cả sản phẩm' },
    { key: 'brands', label: 'Thương hiệu' },
    ...categories.map((c) => {
      const kids = (c.children || []).filter(Boolean);
      if (kids.length) {
        return {
          key: c.slug,
          label: c.name,
          children: kids.map((child) => ({
            key: child.slug,
            label: child.name,
          })),
        };
      }
      return { key: c.slug, label: c.name };
    }),
  ];
}

export default function Header() {
  const navigate = useNavigate();
  const screens = useBreakpoint();
  const isMobile = !screens.md;
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const count = useCartStore((s) => s.count());
  const [q, setQ] = useState('');
  const [options, setOptions] = useState([]);
  const [suggestLoading, setSuggestLoading] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [storeOpen, setStoreOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef(null);
  const suggestMapRef = useRef(new Map());

  const { data: settings } = useQuery({
    queryKey: ['settings-public'],
    queryFn: async () => (await axiosClient.get('/settings/public')).data,
    staleTime: 60_000,
  });
  const store = settings?.store_info || {};
  const hotline = store.hotline || '0979800733';
  const hotlineTel = String(hotline).replace(/\s/g, '');
  const storeEmail = store.email || 'nguyenminhkhanh140104@gmail.com';

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => (await categoryApi.tree()).data,
  });

  const goSearchResults = (term) => {
    const t = (term || '').trim();
    if (!t) {
      message.info('Nhập từ khóa để tìm kiếm');
      return;
    }
    navigate(`/search?q=${encodeURIComponent(t)}`);
    setSearchOpen(false);
    setOptions([]);
  };

  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) {
      setOptions([]);
      setSuggestLoading(false);
      suggestMapRef.current = new Map();
      return undefined;
    }

    let cancelled = false;
    setSuggestLoading(true);
    const timer = setTimeout(async () => {
      try {
        const res = await productApi.suggest(term);
        if (cancelled) return;
        const items = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
        const map = new Map();
        const productOptions = items.map((p) => {
          const key = `product:${p.id}`;
          map.set(key, p);
          return {
            value: key,
            label: (
              <div className="gs-suggest-item">
                <img
                  src={mainProductImage(p)}
                  alt=""
                  width={40}
                  height={40}
                  onError={onMediaError}
                />
                <div className="gs-suggest-meta">
                  <div className="gs-suggest-name">{p.name}</div>
                  <div className="gs-suggest-sub">
                    {p.brand?.name ? `${p.brand.name} · ` : ''}
                    {formatCurrency(p.price)}
                  </div>
                </div>
              </div>
            ),
          };
        });

        suggestMapRef.current = map;
        const next = [...productOptions];
        if (items.length > 0) {
          next.push({
            value: `search:${term}`,
            label: (
              <div className="gs-suggest-all">
                Xem tất cả kết quả cho “{term}”
              </div>
            ),
          });
        } else {
          next.push({
            value: `search:${term}`,
            label: (
              <div className="gs-suggest-empty">
                Không thấy gợi ý — Enter để tìm “{term}”
              </div>
            ),
          });
        }
        setOptions(next);
      } catch {
        if (!cancelled) {
          suggestMapRef.current = new Map();
          setOptions([
            {
              value: `search:${term}`,
              label: (
                <div className="gs-suggest-empty">
                  Không tải được gợi ý — Enter để tìm “{term}”
                </div>
              ),
            },
          ]);
        }
      } finally {
        if (!cancelled) setSuggestLoading(false);
      }
    }, 250);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [q]);

  useEffect(() => {
    if (!accountOpen) return undefined;
    const onDocClick = (e) => {
      if (accountRef.current && !accountRef.current.contains(e.target)) {
        setAccountOpen(false);
      }
    };
    const onEsc = (e) => {
      if (e.key === 'Escape') setAccountOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onEsc);
    };
  }, [accountOpen]);

  const goAccount = (path) => {
    setAccountOpen(false);
    navigate(path);
  };

  const doLogout = () => {
    setAccountOpen(false);
    logout();
    navigate('/');
    message.success('Đã đăng xuất');
  };

  const isAdmin = user?.role === 'admin';

  const navItems = useMemo(() => buildNavItems(categories || []), [categories]);

  const goCategory = ({ key }) => {
    if (!key) return;
    if (key === 'all') navigate('/search');
    else if (key === 'brands') navigate('/brands');
    else navigate(`/category/${key}`);
    setDrawerOpen(false);
  };

  const searchBox = (
    <div className="gs-search-anchor" style={{ width: '100%', position: 'relative' }}>
    <AutoComplete
      className="gs-search-autocomplete"
      options={options}
      value={q}
      style={{ width: '100%' }}
      popupClassName="gs-search-dropdown"
      popupMatchSelectWidth
      defaultActiveFirstOption={false}
      filterOption={false}
      optionFilterProp="label"
      getPopupContainer={(trigger) =>
        trigger?.closest?.('.gs-search-anchor') || trigger?.parentElement || document.body
      }
      notFoundContent={
        suggestLoading ? 'Đang tìm gợi ý…' : q.trim().length >= 2 ? 'Không có gợi ý' : null
      }
      onSearch={(value) => setQ(value)}
      onChange={(value) => {
        // Khi chọn option, value là key nội bộ — không ghi đè ô tìm
        if (String(value || '').startsWith('product:') || String(value || '').startsWith('search:')) {
          return;
        }
        setQ(value ?? '');
      }}
      onSelect={(value) => {
        const raw = String(value || '');
        if (raw.startsWith('product:')) {
          const product = suggestMapRef.current.get(raw);
          if (product?.slug) {
            navigate(`/product/${product.slug}`);
            setQ('');
            setOptions([]);
            setSearchOpen(false);
            return;
          }
        }
        if (raw.startsWith('search:')) {
          goSearchResults(raw.slice('search:'.length));
          setQ('');
          return;
        }
        goSearchResults(raw || q);
        setQ('');
      }}
    >
      <Input.Search
        size="large"
        placeholder="Tìm kiếm sản phẩm, thương hiệu..."
        loading={suggestLoading}
        onSearch={(value) => goSearchResults(value || q)}
        allowClear
        enterButton={<SearchOutlined />}
      />
    </AutoComplete>
    </div>
  );

  return (
    <>
      <div className="gs-promo-bar">
        GlowSkin Beauty · Ưu đãi chăm sóc da · Miễn phí ship đơn từ 500.000đ
      </div>

      <div className="gs-header-main">
        <div
          className="gs-container"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: isMobile ? 8 : 20,
            paddingTop: 12,
            paddingBottom: 12,
          }}
        >
          {isMobile && (
            <Button
              type="text"
              icon={<MenuOutlined />}
              aria-label="Mở menu danh mục"
              onClick={() => setDrawerOpen(true)}
            />
          )}

          <Link
            to="/"
            className="brand-font"
            style={{
              fontSize: isMobile ? 26 : 32,
              fontWeight: 700,
              color: colors.dustyDeep,
              lineHeight: 1,
              whiteSpace: 'nowrap',
            }}
          >
            GlowSkin
          </Link>

          {!isMobile && <div style={{ flex: 1, maxWidth: 560 }}>{searchBox}</div>}

          <div
            style={{
              marginLeft: 'auto',
              display: 'flex',
              alignItems: 'center',
              gap: isMobile ? 4 : 12,
              flexShrink: 0,
            }}
          >
            {isMobile && (
              <Button
                type="text"
                icon={<SearchOutlined />}
                aria-label="Tìm kiếm"
                onClick={() => setSearchOpen(true)}
              />
            )}
            {!isMobile && (
              <>
                <Button
                  type="text"
                  icon={<EnvironmentOutlined />}
                  style={{ color: colors.textMuted }}
                  onClick={() => setStoreOpen(true)}
                >
                  Hệ thống
                </Button>
                <Button
                  type="text"
                  icon={<CustomerServiceOutlined />}
                  style={{ color: colors.textMuted }}
                  href={`tel:${hotlineTel}`}
                >
                  Hotline
                </Button>
              </>
            )}
            {user ? (
              <div
                ref={accountRef}
                className={`gs-account${accountOpen ? ' is-open' : ''}`}
              >
                <button
                  type="button"
                  className="gs-account-trigger"
                  aria-haspopup="menu"
                  aria-expanded={accountOpen}
                  onClick={(e) => {
                    e.stopPropagation();
                    setAccountOpen((v) => !v);
                  }}
                >
                  <UserOutlined />
                  <span className="gs-account-name">{user.fullName}</span>
                  <DownOutlined className="gs-account-caret" />
                </button>

                <div className="gs-account-panel" role="menu">
                  <div className="gs-account-hello">
                    Xin chào
                    <strong>{user.fullName}</strong>
                    {isAdmin && <span className="gs-account-role">Quản trị viên</span>}
                  </div>

                  {isAdmin ? (
                    <>
                      <button type="button" role="menuitem" onClick={() => goAccount('/')}>
                        <ShopOutlined /> Xem trang bán hàng
                      </button>
                      <button type="button" role="menuitem" onClick={() => goAccount('/admin')}>
                        <DashboardOutlined /> Trang admin quản lý
                      </button>
                    </>
                  ) : (
                    <>
                      <button type="button" role="menuitem" onClick={() => goAccount('/cart')}>
                        <ShoppingCartOutlined /> Xem giỏ hàng
                      </button>
                      <button type="button" role="menuitem" onClick={() => goAccount('/account/orders')}>
                        <UnorderedListOutlined /> Xem đơn hàng
                      </button>
                      <button type="button" role="menuitem" onClick={() => goAccount('/account/purchases')}>
                        <HistoryOutlined /> Lịch sử mua hàng
                      </button>
                      <button type="button" role="menuitem" onClick={() => goAccount('/account/profile')}>
                        <UserOutlined /> Hồ sơ tài khoản
                      </button>
                      <button type="button" role="menuitem" onClick={() => goAccount('/account/addresses')}>
                        Sổ địa chỉ
                      </button>
                    </>
                  )}

                  <div className="gs-account-divider" />
                  <button type="button" role="menuitem" className="is-danger" onClick={doLogout}>
                    <LogoutOutlined /> Đăng xuất
                  </button>
                </div>
              </div>
            ) : (
              <Button
                type="primary"
                icon={<UserOutlined />}
                onClick={() => navigate('/login')}
                style={{
                  background: colors.dusty,
                  borderColor: colors.dusty,
                  fontWeight: 600,
                }}
              >
                {isMobile ? '' : 'Đăng nhập'}
              </Button>
            )}
            <Link to="/cart" aria-label={`Giỏ hàng${count ? `, ${count} sản phẩm` : ''}`}>
              <Badge count={count} color={colors.earth} size="small">
                <Button
                  type="primary"
                  icon={<ShoppingCartOutlined />}
                  style={{
                    background: colors.dusty,
                    borderColor: colors.dusty,
                    borderRadius: 10,
                    fontWeight: 600,
                  }}
                >
                  {!isMobile && 'Giỏ hàng'}
                </Button>
              </Badge>
            </Link>
          </div>
        </div>
      </div>

      {!isMobile && (
        <div className="gs-nav-bar">
          <div className="gs-container">
            <Menu
              mode="horizontal"
              selectable={false}
              triggerSubMenuAction="hover"
              items={navItems}
              onClick={goCategory}
              style={{ lineHeight: '44px' }}
            />
          </div>
        </div>
      )}

      <Drawer
        title="Tìm kiếm"
        placement="top"
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        height={140}
      >
        {searchBox}
      </Drawer>

      <Drawer
        title="Danh mục"
        placement="left"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        width={300}
      >
        <Menu
          mode="inline"
          items={navItems}
          onClick={goCategory}
          style={{ border: 'none' }}
        />
        <div style={{ marginTop: 24, padding: '0 12px' }}>
          <Button
            block
            icon={<PhoneOutlined />}
            href={`tel:${hotlineTel}`}
            style={{ marginBottom: 8 }}
          >
            Gọi hotline {hotline}
          </Button>
          <Button block icon={<EnvironmentOutlined />} onClick={() => setStoreOpen(true)}>
            Hệ thống cửa hàng
          </Button>
        </div>
      </Drawer>

      <Modal
        title="Hệ thống cửa hàng GlowSkin"
        open={storeOpen}
        onCancel={() => setStoreOpen(false)}
        footer={[
          <Button key="close" onClick={() => setStoreOpen(false)}>
            Đóng
          </Button>,
          <Button key="call" type="primary" href={`tel:${hotlineTel}`} icon={<PhoneOutlined />}>
            Gọi {hotline}
          </Button>,
        ]}
      >
        <Typography.Paragraph>
          <strong>GlowSkin Beauty – Showroom demo</strong>
        </Typography.Paragraph>
        <Typography.Paragraph style={{ marginBottom: 8 }}>
          123 Nguyễn Huệ, Quận 1, TP.HCM
        </Typography.Paragraph>
        <Typography.Paragraph type="secondary" style={{ marginBottom: 0 }}>
          Giờ mở cửa: 9:00 – 21:00 (T2–CN) · Hotline: {hotline} · Email: {storeEmail}
        </Typography.Paragraph>
      </Modal>
    </>
  );
}
