import {
  Alert,
  Button,
  Col,
  Empty,
  Input,
  List,
  Row,
  Space,
  Tag,
  Typography,
  message,
} from 'antd';
import { SendOutlined, ReloadOutlined } from '@ant-design/icons';
import { useEffect, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { adminChatApi } from '../../../api/chat.api';
import { getSocket, getSocketStatus } from '../../../lib/socket';
import { colors } from '../../../theme/tokens';

export default function AdminChatPage() {
  const qc = useQueryClient();
  const [activeId, setActiveId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [socketInfo, setSocketInfo] = useState(() => getSocketStatus());
  const bottomRef = useRef(null);

  const refreshSocketInfo = () => setSocketInfo(getSocketStatus());

  const { data: conversations = [], isLoading } = useQuery({
    queryKey: ['admin-chat-conversations'],
    queryFn: async () => (await adminChatApi.conversations()).data,
    refetchInterval: 15000,
  });

  useEffect(() => {
    const s = getSocket();
    refreshSocketInfo();
    if (!s) return undefined;

    const bump = () => refreshSocketInfo();
    const onConnect = () => {
      refreshSocketInfo();
      if (activeId) s.emit('chat:join', { conversationId: activeId });
    };
    const onUpdated = () => {
      qc.invalidateQueries({ queryKey: ['admin-chat-conversations'] });
    };
    const onMessage = (msg) => {
      if (msg.conversationId === activeId) {
        setMessages((prev) => {
          if (prev.some((m) => m.id === msg.id)) return prev;
          return [...prev, msg];
        });
      }
      onUpdated();
    };

    s.on('connect', onConnect);
    s.on('disconnect', bump);
    s.on('connect_error', bump);
    s.on('chat:conversation-updated', onUpdated);
    s.on('chat:message', onMessage);
    return () => {
      s.off('connect', onConnect);
      s.off('disconnect', bump);
      s.off('connect_error', bump);
      s.off('chat:conversation-updated', onUpdated);
      s.off('chat:message', onMessage);
    };
  }, [activeId, qc]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const selectConv = async (id) => {
    setActiveId(id);
    const s = getSocket();
    if (s?.connected) s.emit('chat:join', { conversationId: id });
    try {
      const res = await adminChatApi.messages(id);
      setMessages(res.data.messages || []);
    } catch (e) {
      message.error(e.message);
    }
  };

  const sendViaRest = async (content) => {
    const res = await adminChatApi.send({ conversationId: activeId, content });
    const msg = res.data;
    if (msg) {
      setMessages((prev) => {
        if (prev.some((m) => m.id === msg.id)) return prev;
        return [...prev, msg];
      });
    }
    setText('');
    qc.invalidateQueries({ queryKey: ['admin-chat-conversations'] });
    message.success('Đã gửi qua REST (socket chưa sẵn sàng)');
  };

  const send = async () => {
    const content = text.trim();
    if (!content || !activeId || sending) return;
    setSending(true);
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
        const timer = setTimeout(() => {
          reject(new Error('Socket timeout — thử REST'));
        }, 4000);
        s.emit('chat:send', { conversationId: activeId, content }, (ack) => {
          clearTimeout(timer);
          if (!ack?.ok) {
            reject(new Error(ack?.message || 'Socket từ chối gửi'));
            return;
          }
          setText('');
          resolve();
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
      setSending(false);
      refreshSocketInfo();
    }
  };

  const reconnect = () => {
    const s = getSocket();
    if (!s) {
      message.error('Chưa có token — đăng nhập lại admin');
      refreshSocketInfo();
      return;
    }
    s.disconnect();
    s.connect();
    message.info('Đang kết nối lại socket…');
    setTimeout(refreshSocketInfo, 500);
  };

  const active = conversations.find((c) => c.id === activeId);
  const statusColor =
    socketInfo.state === 'connected'
      ? 'green'
      : socketInfo.state === 'no_token'
        ? 'red'
        : 'orange';

  return (
    <div>
      <Space style={{ width: '100%', justifyContent: 'space-between', marginBottom: 8 }} wrap>
        <Typography.Title level={3} style={{ margin: 0 }}>
          Chat khách hàng (Realtime)
        </Typography.Title>
        <Space wrap>
          <Tag color={statusColor}>{socketInfo.detail}</Tag>
          <Button size="small" icon={<ReloadOutlined />} onClick={reconnect}>
            Kết nối lại
          </Button>
        </Space>
      </Space>

      {socketInfo.state !== 'connected' && (
        <Alert
          type={socketInfo.state === 'no_token' ? 'error' : 'warning'}
          showIcon
          style={{ marginBottom: 12 }}
          message={
            socketInfo.state === 'no_token'
              ? 'Không có token — không gửi được realtime'
              : 'Socket chưa sẵn sàng — gửi tin sẽ tự fallback REST'
          }
          description={socketInfo.detail}
        />
      )}

      <Row gutter={16} style={{ minHeight: 520 }}>
        <Col xs={24} md={8}>
          <div
            style={{
              background: '#fff',
              border: `1px solid ${colors.border}`,
              borderRadius: 12,
              height: 520,
              overflow: 'auto',
            }}
          >
            <List
              loading={isLoading}
              dataSource={conversations}
              locale={{ emptyText: 'Chưa có hội thoại' }}
              renderItem={(item) => (
                <List.Item
                  onClick={() => selectConv(item.id)}
                  style={{
                    cursor: 'pointer',
                    background: item.id === activeId ? colors.cream : undefined,
                    padding: '12px 16px',
                  }}
                >
                  <List.Item.Meta
                    title={item.customer?.fullName || `KH #${item.customerId}`}
                    description={
                      <Typography.Text ellipsis type="secondary" style={{ maxWidth: 200 }}>
                        {item.lastMessage?.content || 'Chưa có tin nhắn'}
                      </Typography.Text>
                    }
                  />
                </List.Item>
              )}
            />
          </div>
        </Col>
        <Col xs={24} md={16}>
          <div
            style={{
              background: '#fff',
              border: `1px solid ${colors.border}`,
              borderRadius: 12,
              height: 520,
              display: 'flex',
              flexDirection: 'column',
              padding: 12,
            }}
          >
            {!activeId ? (
              <Empty description="Chọn hội thoại bên trái" style={{ margin: 'auto' }} />
            ) : (
              <>
                <Typography.Text strong style={{ marginBottom: 8 }}>
                  {active?.customer?.fullName} · {active?.customer?.email}
                </Typography.Text>
                <div style={{ flex: 1, overflowY: 'auto', marginBottom: 8 }}>
                  {messages.map((m) => {
                    const mine = m.senderRole === 'admin';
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
                            maxWidth: '75%',
                            padding: '8px 12px',
                            borderRadius: 12,
                            background: mine ? colors.blush : '#f5f5f5',
                          }}
                        >
                          <div style={{ fontSize: 11, opacity: 0.7 }}>
                            {m.sender?.fullName || m.senderRole}
                          </div>
                          <div>{m.content}</div>
                        </div>
                      </div>
                    );
                  })}
                  <div ref={bottomRef} />
                </div>
                <Space.Compact style={{ width: '100%' }}>
                  <Input
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    onPressEnter={send}
                    placeholder="Trả lời khách..."
                    disabled={sending}
                  />
                  <Button
                    type="primary"
                    icon={<SendOutlined />}
                    onClick={send}
                    loading={sending}
                  >
                    Gửi
                  </Button>
                </Space.Compact>
              </>
            )}
          </div>
        </Col>
      </Row>
    </div>
  );
}
