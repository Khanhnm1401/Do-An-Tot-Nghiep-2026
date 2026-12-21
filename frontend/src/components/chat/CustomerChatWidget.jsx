import {
  Alert,
  Badge,
  Button,
  Drawer,
  Input,
  Segmented,
  Space,
  Tag,
  Typography,
  message,
} from 'antd';
import {
  CommentOutlined,
  RobotOutlined,
  SendOutlined,
  UserOutlined,
  ClearOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { chatApi } from '../../api/chat.api';
import { chatbotApi } from '../../api/chatbot.api';
import { getSocket, getSocketStatus } from '../../lib/socket';
import { colors } from '../../theme/tokens';
import { formatCurrency } from '../../utils/formatCurrency';

const SESSION_KEY = 'glowskin_chatbot_session';
const FILTERS_KEY = 'glowskin_chatbot_filters';

const loadJson = (key, fallback) => {
  try {
    const raw = sessionStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

function ProductChatCard({ product, onNavigate }) {
  const inStock = product.inStock !== false && product.availability !== 'tạm hết hàng';
  const onSale = Boolean(product.onSale) || Number(product.originalPrice) > Number(product.price);
  const discount =
    product.discountPct ||
    (onSale
      ? Math.round((1 - Number(product.price) / Number(product.originalPrice)) * 100)
      : 0);

  return (
    <Link
      to={`/product/${product.slug || product.id}`}
      onClick={onNavigate}
      style={{
        display: 'flex',
        gap: 8,
        alignItems: 'center',
        padding: 6,
        borderRadius: 8,
        background: '#fff',
        border: '1px solid #ede4dc',
        color: 'inherit',
        textDecoration: 'none',
      }}
    >
      <div style={{ position: 'relative', flexShrink: 0 }}>
        <img
          src={product.imageUrl || '/placeholder-product.svg'}
          alt=""
          width={44}
          height={44}
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = '/placeholder-product.svg';
          }}
          style={{ objectFit: 'cover', borderRadius: 6, display: 'block' }}
        />
        {onSale && discount > 0 && (
          <span
            style={{
              position: 'absolute',
              top: -4,
              left: -4,
              background: colors.earth || '#8B6358',
              color: '#fff',
              fontSize: 9,
              fontWeight: 700,
              padding: '1px 4px',
              borderRadius: 4,
            }}
          >
            -{discount}%
          </span>
        )}
      </div>
      <div style={{ minWidth: 0, flex: 1 }}>
        <div
          style={{
            fontSize: 12,
            fontWeight: 600,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {product.name}
        </div>
        <div style={{ fontSize: 11, display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
          <span style={{ fontWeight: 600, color: colors.dusty }}>{formatCurrency(product.price)}</span>
          {onSale && (
            <span style={{ textDecoration: 'line-through', opacity: 0.55 }}>
              {formatCurrency(product.originalPrice)}
            </span>
          )}
        </div>
        <div style={{ marginTop: 2, display: 'flex', gap: 4, flexWrap: 'wrap' }}>
          <Tag
            color={inStock ? 'success' : 'default'}
            style={{ margin: 0, fontSize: 10, lineHeight: '16px', padding: '0 4px' }}
          >
            {inStock ? 'Còn hàng' : 'Hết hàng'}
          </Tag>
          {onSale && (
            <Tag color="volcano" style={{ margin: 0, fontSize: 10, lineHeight: '16px', padding: '0 4px' }}>
              Đang sale
            </Tag>
          )}
        </div>
      </div>
    </Link>
  );
}

export default function CustomerChatWidget() {
  const user = useAuthStore((s) => s.user);
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState('bot');
  const [conversationId, setConversationId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [botMessages, setBotMessages] = useState([
    {
      id: 'welcome',
      role: 'bot',
      content:
        'Xin chào! Mình là trợ lý AI GlowSkin. Có thể nhớ ngân sách / loại da trong phiên chat. Ví dụ: “da dầu dưới 400k” rồi hỏi tiếp “kem chống nắng”.',
    },
  ]);
  const [session, setSession] = useState(() => loadJson(SESSION_KEY, null));
  const [filters, setFilters] = useState(() =>
    loadJson(FILTERS_KEY, { onSale: false, inStock: true }),
  );
  const [text, setText] = useState('');
  const [unread, setUnread] = useState(0);
  const [botLoading, setBotLoading] = useState(false);
  const [sendingAdmin, setSendingAdmin] = useState(false);
  const [socketInfo, setSocketInfo] = useState(() => getSocketStatus());
  const bottomRef = useRef(null);

  const refreshSocketInfo = () => setSocketInfo(getSocketStatus());

  useEffect(() => {
    try {
      if (session) sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
      else sessionStorage.removeItem(SESSION_KEY);
    } catch {
      /* ignore */
    }
  }, [session]);

  useEffect(() => {
    try {
      sessionStorage.setItem(FILTERS_KEY, JSON.stringify(filters));
    } catch {
      /* ignore */
    }
  }, [filters]);

  useEffect(() => {
    if (!user || user.role !== 'customer') return undefined;
    const s = getSocket();
    refreshSocketInfo();
    if (!s) return undefined;

    const bump = () => refreshSocketInfo();
    const onConnect = () => {
      refreshSocketInfo();
      if (conversationId) s.emit('chat:join', { conversationId });
    };
    const onMessage = (msg) => {
      if (conversationId && msg.conversationId !== conversationId) return;
      setMessages((prev) => {
        if (prev.some((m) => m.id === msg.id)) return prev;
        return [...prev, msg];
      });
      if (!open && msg.senderRole === 'admin') setUnread((n) => n + 1);
    };
    s.on('connect', onConnect);
    s.on('disconnect', bump);
    s.on('connect_error', bump);
    s.on('chat:message', onMessage);
    return () => {
      s.off('connect', onConnect);
      s.off('disconnect', bump);
      s.off('connect_error', bump);
      s.off('chat:message', onMessage);
    };
  }, [user, conversationId, open]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, botMessages, open, mode]);

  const loadAdminChat = async () => {
    try {
      const convRes = await chatApi.myConversation();
      const id = convRes.data.id;
      setConversationId(id);
      const msgRes = await chatApi.messages(id);
      setMessages(msgRes.data.messages || []);
      const s = getSocket();
      if (s?.connected) s.emit('chat:join', { conversationId: id });
      refreshSocketInfo();
    } catch (e) {
      message.error(e.message);
    }
  };

  const handleOpen = async () => {
    setOpen(true);
    setUnread(0);
    if (mode === 'admin' && user?.role === 'customer') await loadAdminChat();
  };

  const onModeChange = async (next) => {
    setMode(next);
    if (next === 'admin') {
      if (!user || user.role !== 'customer') {
        message.info('Đăng nhập để chat với nhân viên');
        return;
      }
      await loadAdminChat();
    }
  };

  const clearBotSession = () => {
    setSession(null);
    setFilters({ onSale: false, inStock: true });
    setBotMessages([
      {
        id: `reset-${Date.now()}`,
        role: 'bot',
        content: 'Đã xóa bộ nhớ phiên (ngân sách / loại da). Bạn hỏi lại từ đầu nhé.',
      },
    ]);
  };

  const sendViaRest = async (content) => {
    if (!conversationId) throw new Error('Chưa có hội thoại');
    const res = await chatApi.send({ conversationId, content });
    const msg = res.data;
    if (msg) {
      setMessages((prev) => {
        if (prev.some((m) => m.id === msg.id)) return prev;
        return [...prev, msg];
      });
    }
    setText('');
    message.success('Đã gửi qua REST (socket chưa sẵn sàng)');
  };

  const sendAdmin = async () => {
    const content = text.trim();
    if (!content || !conversationId || sendingAdmin) return;
    setSendingAdmin(true);
    try {
      const s = getSocket();
      refreshSocketInfo();

      if (!s) {
        await sendViaRest(content);
        return;
      }
      if (!s.connected) {
        s.connect();
        await new Promise((r) => setTimeout(r, 400));
      }
      if (!s.connected) {
        await sendViaRest(content);
        return;
      }

      await new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error('Socket timeout')), 4000);
        s.emit('chat:send', { conversationId, content }, (ack) => {
          clearTimeout(timer);
          if (!ack?.ok) reject(new Error(ack?.message || 'Socket từ chối gửi'));
          else {
            setText('');
            resolve();
          }
        });
      });
    } catch (e) {
      try {
        await sendViaRest(content);
      } catch (restErr) {
        message.error(
          `${e.message || 'Gửi thất bại'} · REST: ${restErr.message || 'lỗi'} · ${getSocketStatus().detail}`,
        );
      }
    } finally {
      setSendingAdmin(false);
      refreshSocketInfo();
    }
  };

  const reconnectSocket = () => {
    const s = getSocket();
    if (!s) {
      message.error('Chưa đăng nhập — không có token socket');
      refreshSocketInfo();
      return;
    }
    s.disconnect();
    s.connect();
    message.info('Đang kết nối lại socket…');
    setTimeout(refreshSocketInfo, 500);
  };

  const sendBot = async () => {
    const content = text.trim();
    if (!content || botLoading) return;
    const userMsg = { id: `u-${Date.now()}`, role: 'user', content };
    setBotMessages((prev) => [...prev, userMsg]);
    setText('');
    setBotLoading(true);
    try {
      const res = await chatbotApi.ask({
        question: content,
        session,
        filters,
      });
      const data = res.data;
      if (data.session) setSession(data.session);
      else if (data.intent?.clearSession) setSession(null);

      const isMock =
        data.fallback ||
        data.source === 'mock' ||
        String(data.model || '').includes('mock') ||
        String(data.model || '').includes('fallback');

      setBotMessages((prev) => [
        ...prev,
        {
          id: `b-${Date.now()}`,
          role: 'bot',
          content: data.answer,
          products: data.products,
          intentSummary: data.intent?.summary,
          fromSession: data.intent?.fromSession,
          model: data.model,
          source: data.source,
          fallback: isMock,
          fallbackReason: data.fallbackReason,
        },
      ]);
      if (isMock) {
        message.warning(
          data.fallbackReason
            ? `Trả lời mock/fallback: ${data.fallbackReason}`
            : `Trả lời mock (${data.model || 'mock'}) — không phải Gemini thật`,
        );
      }
    } catch (e) {
      message.error(e.message);
      setBotMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'bot',
          content: 'Xin lỗi, trợ lý đang bận. Thử lại hoặc chat với nhân viên nhé.',
        },
      ]);
    } finally {
      setBotLoading(false);
    }
  };

  const send = () => (mode === 'bot' ? sendBot() : sendAdmin());

  const toggleFilter = (key) => {
    setFilters((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const socketColor =
    socketInfo.state === 'connected'
      ? 'green'
      : socketInfo.state === 'no_token'
        ? 'red'
        : 'orange';

  return (
    <>
      <div
        style={{
          position: 'fixed',
          right: 24,
          bottom: 24,
          zIndex: 1000,
        }}
      >
        <Badge count={unread} offset={[-4, 4]}>
          <Button
            type="primary"
            shape="circle"
            size="large"
            icon={mode === 'bot' ? <RobotOutlined /> : <CommentOutlined />}
            onClick={handleOpen}
            style={{
              width: 56,
              height: 56,
              background: colors.dusty,
              borderColor: colors.dusty,
              boxShadow: '0 8px 24px rgba(92,64,51,0.25)',
            }}
          />
        </Badge>
      </div>

      <Drawer
        title="Hỗ trợ GlowSkin"
        open={open}
        onClose={() => setOpen(false)}
        width={400}
        styles={{ body: { display: 'flex', flexDirection: 'column', padding: 12 } }}
      >
        <Segmented
          block
          value={mode}
          onChange={onModeChange}
          options={[
            { label: 'Trợ lý AI', value: 'bot', icon: <RobotOutlined /> },
            { label: 'Nhân viên', value: 'admin', icon: <UserOutlined /> },
          ]}
          style={{ marginBottom: 12 }}
        />

        {mode === 'bot' ? (
          <>
            <div
              style={{
                marginBottom: 10,
                padding: 8,
                borderRadius: 10,
                background: '#faf6f2',
                border: '1px solid #ede4dc',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginBottom: 6 }}>
                <Typography.Text style={{ fontSize: 12 }}>
                  {session?.summary ? (
                    <>
                      Đang nhớ: <strong>{session.summary}</strong>
                    </>
                  ) : (
                    'Chưa có bộ nhớ phiên'
                  )}
                </Typography.Text>
                <Button
                  type="link"
                  size="small"
                  icon={<ClearOutlined />}
                  onClick={clearBotSession}
                  style={{ padding: 0, height: 'auto' }}
                >
                  Xóa nhớ
                </Button>
              </div>
              <Space size={[6, 6]} wrap>
                <Tag.CheckableTag
                  checked={filters.inStock}
                  onChange={() => toggleFilter('inStock')}
                >
                  Còn hàng
                </Tag.CheckableTag>
                <Tag.CheckableTag
                  checked={filters.onSale}
                  onChange={() => toggleFilter('onSale')}
                >
                  Đang sale
                </Tag.CheckableTag>
              </Space>
            </div>

            <div style={{ flex: 1, overflowY: 'auto', marginBottom: 12 }}>
              {botMessages.map((m) => {
                const mine = m.role === 'user';
                return (
                  <div
                    key={m.id}
                    style={{
                      display: 'flex',
                      justifyContent: mine ? 'flex-end' : 'flex-start',
                      marginBottom: 8,
                    }}
                  >
                    <div
                      style={{
                        maxWidth: '88%',
                        padding: '8px 12px',
                        borderRadius: 12,
                        background: mine ? colors.blush : '#f5f5f5',
                        color: colors.text,
                        whiteSpace: 'pre-wrap',
                      }}
                    >
                      {!mine && (
                        <div style={{ fontSize: 11, opacity: 0.85, marginBottom: 4 }}>
                          <Space size={4} wrap>
                            <span>Trợ lý AI{m.fromSession ? ' · nhớ phiên' : ''}</span>
                            {m.model && (
                              <Tag
                                color={m.fallback ? 'orange' : 'green'}
                                style={{ margin: 0, fontSize: 10, lineHeight: '16px', padding: '0 4px' }}
                              >
                                {m.fallback
                                  ? `Mock · ${m.model}`
                                  : `Gemini · ${m.model}`}
                              </Tag>
                            )}
                          </Space>
                          {m.fallback && m.fallbackReason && (
                            <div style={{ fontSize: 10, color: '#a8611a', marginTop: 2 }}>
                              {m.fallbackReason}
                            </div>
                          )}
                        </div>
                      )}
                      <div>{m.content}</div>
                      {m.products?.length > 0 && (
                        <div style={{ marginTop: 10, display: 'grid', gap: 8 }}>
                          {m.products.slice(0, 3).map((p) => (
                            <ProductChatCard
                              key={p.id}
                              product={p}
                              onNavigate={() => setOpen(false)}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
              {botLoading && (
                <Typography.Text type="secondary">Đang tìm câu trả lời…</Typography.Text>
              )}
              <div ref={bottomRef} />
            </div>
          </>
        ) : !user || user.role !== 'customer' ? (
          <div style={{ flex: 1, display: 'grid', placeItems: 'center', textAlign: 'center' }}>
            <div>
              <Typography.Paragraph>
                Đăng nhập tài khoản khách để chat realtime với nhân viên GlowSkin.
              </Typography.Paragraph>
              <Link to="/login">Đăng nhập</Link>
            </div>
          </div>
        ) : (
          <>
            <div style={{ marginBottom: 8, display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <Tag color={socketColor}>{socketInfo.detail}</Tag>
              <Button size="small" icon={<ReloadOutlined />} onClick={reconnectSocket}>
                Kết nối lại
              </Button>
            </div>
            {socketInfo.state !== 'connected' && (
              <Alert
                type="warning"
                showIcon
                style={{ marginBottom: 8 }}
                message="Socket chưa sẵn sàng — gửi tin sẽ tự fallback REST"
                description={socketInfo.detail}
              />
            )}
            <div style={{ flex: 1, overflowY: 'auto', marginBottom: 12 }}>
              {messages.length === 0 && (
                <Typography.Text type="secondary">
                  Gửi tin nhắn để được nhân viên hỗ trợ.
                </Typography.Text>
              )}
              {messages.map((m) => {
                const mine = m.senderId === user.id;
                return (
                  <div
                    key={m.id}
                    style={{
                      display: 'flex',
                      justifyContent: mine ? 'flex-end' : 'flex-start',
                      marginBottom: 8,
                    }}
                  >
                    <div
                      style={{
                        maxWidth: '80%',
                        padding: '8px 12px',
                        borderRadius: 12,
                        background: mine ? colors.blush : '#f5f5f5',
                        color: colors.text,
                      }}
                    >
                      {!mine && (
                        <div style={{ fontSize: 11, opacity: 0.7, marginBottom: 2 }}>
                          {m.sender?.fullName || 'Admin'}
                        </div>
                      )}
                      <div>{m.content}</div>
                    </div>
                  </div>
                );
              })}
              <div ref={bottomRef} />
            </div>
          </>
        )}

        {(mode === 'bot' || (user && user.role === 'customer')) && (
          <Space.Compact style={{ width: '100%' }}>
            <Input
              value={text}
              onChange={(e) => setText(e.target.value)}
              onPressEnter={send}
              placeholder={
                mode === 'bot'
                  ? session?.maxPrice
                    ? `Hỏi tiếp (≤ ${Number(session.maxPrice).toLocaleString('vi-VN')}đ)…`
                    : 'Hỏi trợ lý AI…'
                  : 'Nhập tin nhắn…'
              }
              disabled={(botLoading && mode === 'bot') || sendingAdmin}
            />
            <Button
              type="primary"
              icon={<SendOutlined />}
              onClick={send}
              loading={(mode === 'bot' && botLoading) || sendingAdmin}
            />
          </Space.Compact>
        )}
      </Drawer>
    </>
  );
}
