import { Button, Col, Empty, Input, List, Row, Space, Typography, message } from 'antd';
import { SendOutlined } from '@ant-design/icons';
import { useEffect, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { adminChatApi } from '../../../api/chat.api';
import { getSocket } from '../../../lib/socket';
import { colors } from '../../../theme/tokens';

export default function AdminChatPage() {
  const qc = useQueryClient();
  const [activeId, setActiveId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const bottomRef = useRef(null);

  const { data: conversations = [], isLoading } = useQuery({
    queryKey: ['admin-chat-conversations'],
    queryFn: async () => (await adminChatApi.conversations()).data,
    refetchInterval: 15000,
  });

  useEffect(() => {
    const s = getSocket();
    if (!s) return undefined;
    s.emit('chat:join', {});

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
    s.on('chat:conversation-updated', onUpdated);
    s.on('chat:message', onMessage);
    return () => {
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
    s?.emit('chat:join', { conversationId: id });
    try {
      const res = await adminChatApi.messages(id);
      setMessages(res.data.messages || []);
    } catch (e) {
      message.error(e.message);
    }
  };

  const send = () => {
    const content = text.trim();
    if (!content || !activeId) return;
    const s = getSocket();
    s?.emit(
      'chat:send',
      { conversationId: activeId, content },
      (ack) => {
        if (!ack?.ok) message.error(ack?.message || 'Gửi thất bại');
        else setText('');
      },
    );
  };

  const active = conversations.find((c) => c.id === activeId);

  return (
    <div>
      <Typography.Title level={3}>Chat khách hàng (Realtime)</Typography.Title>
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
                  />
                  <Button type="primary" icon={<SendOutlined />} onClick={send}>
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
