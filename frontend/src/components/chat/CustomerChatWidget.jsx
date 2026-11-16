import {
  Badge,
  Button,
  Drawer,
  Input,
  Segmented,
  Space,
  Typography,
  message,
} from 'antd';
import { CommentOutlined, RobotOutlined, SendOutlined, UserOutlined } from '@ant-design/icons';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { chatApi } from '../../api/chat.api';
import { chatbotApi } from '../../api/chatbot.api';
import { getSocket } from '../../lib/socket';
import { colors } from '../../theme/tokens';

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
        'Xin chào! Mình là trợ lý AI GlowSkin. Hỏi về sản phẩm, loại da, giao hàng… hoặc chuyển sang Chat nhân viên.',
    },
  ]);
  const [text, setText] = useState('');
  const [unread, setUnread] = useState(0);
  const [botLoading, setBotLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    if (!user || user.role !== 'customer') return undefined;
    const s = getSocket();
    if (!s) return undefined;

    const onMessage = (msg) => {
      if (conversationId && msg.conversationId !== conversationId) return;
      setMessages((prev) => {
        if (prev.some((m) => m.id === msg.id)) return prev;
        return [...prev, msg];
      });
      if (!open && msg.senderRole === 'admin') setUnread((n) => n + 1);
    };
    s.on('chat:message', onMessage);
    return () => s.off('chat:message', onMessage);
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
      getSocket()?.emit('chat:join', { conversationId: id });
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

  const sendAdmin = () => {
    const content = text.trim();
    if (!content) return;
    const s = getSocket();
    if (!s) {
      message.error('Chưa kết nối chat');
      return;
    }
    s.emit('chat:send', { conversationId, content }, (ack) => {
      if (!ack?.ok) message.error(ack?.message || 'Gửi thất bại');
      else setText('');
    });
  };

  const sendBot = async () => {
    const content = text.trim();
    if (!content || botLoading) return;
    const userMsg = { id: `u-${Date.now()}`, role: 'user', content };
    setBotMessages((prev) => [...prev, userMsg]);
    setText('');
    setBotLoading(true);
    try {
      const res = await chatbotApi.ask({ question: content });
      const data = res.data;
      const productHints = (data.products || [])
        .slice(0, 3)
        .map((p) => p.name)
        .join(', ');
      setBotMessages((prev) => [
        ...prev,
        {
          id: `b-${Date.now()}`,
          role: 'bot',
          content: data.answer,
          products: data.products,
          hint: productHints ? `Gợi ý: ${productHints}` : null,
        },
      ]);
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

  return (
    <>
      <Badge count={unread} offset={[-4, 4]}>
        <Button
          type="primary"
          shape="circle"
          size="large"
          icon={mode === 'bot' ? <RobotOutlined /> : <CommentOutlined />}
          onClick={handleOpen}
          style={{
            position: 'fixed',
            right: 24,
            bottom: 24,
            zIndex: 1000,
            width: 56,
            height: 56,
            background: colors.dusty,
            borderColor: colors.dusty,
            boxShadow: '0 8px 24px rgba(92,64,51,0.25)',
          }}
        />
      </Badge>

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
                        maxWidth: '85%',
                        padding: '8px 12px',
                        borderRadius: 12,
                        background: mine ? colors.blush : '#f5f5f5',
                        color: colors.text,
                        whiteSpace: 'pre-wrap',
                      }}
                    >
                      {!mine && (
                        <div style={{ fontSize: 11, opacity: 0.7, marginBottom: 2 }}>Trợ lý AI</div>
                      )}
                      <div>{m.content}</div>
                      {m.products?.length > 0 && (
                        <div style={{ marginTop: 10, display: 'grid', gap: 8 }}>
                          {m.products.slice(0, 3).map((p) => (
                            <Link
                              key={p.id}
                              to={`/product/${p.slug || p.id}`}
                              onClick={() => setOpen(false)}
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
                              {p.imageUrl ? (
                                <img
                                  src={p.imageUrl}
                                  alt=""
                                  width={40}
                                  height={40}
                                  style={{ objectFit: 'cover', borderRadius: 6 }}
                                />
                              ) : (
                                <div
                                  style={{
                                    width: 40,
                                    height: 40,
                                    borderRadius: 6,
                                    background: '#f0e6df',
                                  }}
                                />
                              )}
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
                                  {p.name}
                                </div>
                                <div style={{ fontSize: 11, opacity: 0.75 }}>
                                  {Number(p.price || 0).toLocaleString('vi-VN')}đ
                                  {p.availability ? ` · ${p.availability}` : ''}
                                </div>
                              </div>
                            </Link>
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
        )}

        {(mode === 'bot' || (user && user.role === 'customer')) && (
          <Space.Compact style={{ width: '100%' }}>
            <Input
              value={text}
              onChange={(e) => setText(e.target.value)}
              onPressEnter={send}
              placeholder={mode === 'bot' ? 'Hỏi trợ lý AI…' : 'Nhập tin nhắn…'}
              disabled={botLoading && mode === 'bot'}
            />
            <Button
              type="primary"
              icon={<SendOutlined />}
              onClick={send}
              loading={mode === 'bot' && botLoading}
            />
          </Space.Compact>
        )}
      </Drawer>
    </>
  );
}
