import { Badge, Button, Drawer, Input, Space, Typography, message } from 'antd';
import { CommentOutlined, SendOutlined } from '@ant-design/icons';
import { useEffect, useRef, useState } from 'react';
import { useAuthStore } from '../../stores/authStore';
import { chatApi } from '../../api/chat.api';
import { getSocket } from '../../lib/socket';
import { colors } from '../../theme/tokens';

export default function CustomerChatWidget() {
  const user = useAuthStore((s) => s.user);
  const [open, setOpen] = useState(false);
  const [conversationId, setConversationId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [unread, setUnread] = useState(0);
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
  }, [messages, open]);

  const loadChat = async () => {
    try {
      const convRes = await chatApi.myConversation();
      const id = convRes.data.id;
      setConversationId(id);
      const msgRes = await chatApi.messages(id);
      setMessages(msgRes.data.messages || []);
      const s = getSocket();
      s?.emit('chat:join', { conversationId: id });
    } catch (e) {
      message.error(e.message);
    }
  };

  const handleOpen = async () => {
    setOpen(true);
    setUnread(0);
    await loadChat();
  };

  const send = () => {
    const content = text.trim();
    if (!content) return;
    const s = getSocket();
    if (!s) {
      message.error('Chưa kết nối chat');
      return;
    }
    s.emit(
      'chat:send',
      { conversationId, content },
      (ack) => {
        if (!ack?.ok) message.error(ack?.message || 'Gửi thất bại');
        else setText('');
      },
    );
  };

  if (!user || user.role !== 'customer') return null;

  return (
    <>
      <Badge count={unread} offset={[-4, 4]}>
        <Button
          type="primary"
          shape="circle"
          size="large"
          icon={<CommentOutlined />}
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
        title="Chat với GlowSkin"
        open={open}
        onClose={() => setOpen(false)}
        width={380}
        styles={{ body: { display: 'flex', flexDirection: 'column', padding: 12 } }}
      >
        <div style={{ flex: 1, overflowY: 'auto', marginBottom: 12 }}>
          {messages.length === 0 && (
            <Typography.Text type="secondary">
              Xin chào! Gửi tin nhắn để được hỗ trợ.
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
        <Space.Compact style={{ width: '100%' }}>
          <Input
            value={text}
            onChange={(e) => setText(e.target.value)}
            onPressEnter={send}
            placeholder="Nhập tin nhắn..."
          />
          <Button type="primary" icon={<SendOutlined />} onClick={send} />
        </Space.Compact>
      </Drawer>
    </>
  );
}
