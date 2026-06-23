'use client';

import { useState } from 'react';
import { useStore } from '@/lib/store';
import { Button } from '@/components/ui/button';
import type { ContactMessage } from '@/lib/types';
import { MessageSquare, Phone, Trash2, Eye, X, Mail, MailOpen } from 'lucide-react';

export default function AdminMessagesPage() {
  const messages = useStore((state) => state.messages);
  const markMessageAsRead = useStore((state) => state.markMessageAsRead);
  const deleteMessage = useStore((state) => state.deleteMessage);
  const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null);
  const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all');

  const filteredMessages = messages
    .filter((msg) => {
      if (filter === 'unread') return !msg.read;
      if (filter === 'read') return msg.read;
      return true;
    })
    .reverse();

  const handleViewMessage = (message: ContactMessage) => {
    setSelectedMessage(message);
    if (!message.read) {
      markMessageAsRead(message.id);
    }
  };

  const handleDelete = (id: string) => {
    if (confirm('هل أنتِ متأكدة من حذف هذه الرسالة؟')) {
      deleteMessage(id);
      if (selectedMessage?.id === id) {
        setSelectedMessage(null);
      }
    }
  };

  const unreadCount = messages.filter((m) => !m.read).length;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">الرسائل</h1>
          {unreadCount > 0 && (
            <p className="text-sm text-muted-foreground">{unreadCount} رسالة غير مقروءة</p>
          )}
        </div>
        <div className="flex gap-2">
          <Button
            variant={filter === 'all' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilter('all')}
          >
            الكل ({messages.length})
          </Button>
          <Button
            variant={filter === 'unread' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilter('unread')}
          >
            غير مقروءة ({unreadCount})
          </Button>
          <Button
            variant={filter === 'read' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilter('read')}
          >
            مقروءة ({messages.length - unreadCount})
          </Button>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Messages List */}
        <div className="lg:col-span-1 bg-card rounded-xl border border-border overflow-hidden">
          {filteredMessages.length === 0 ? (
            <div className="text-center py-12">
              <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">لا توجد رسائل</p>
            </div>
          ) : (
            <div className="divide-y divide-border max-h-[600px] overflow-y-auto">
              {filteredMessages.map((message) => (
                <div
                  key={message.id}
                  onClick={() => handleViewMessage(message)}
                  className={`p-4 cursor-pointer transition-colors hover:bg-muted ${
                    selectedMessage?.id === message.id ? 'bg-muted' : ''
                  } ${!message.read ? 'border-r-4 border-r-primary' : ''}`}
                >
                  <div className="flex items-start justify-between mb-1">
                    <div className="flex items-center gap-2">
                      {message.read ? (
                        <MailOpen className="h-4 w-4 text-muted-foreground" />
                      ) : (
                        <Mail className="h-4 w-4 text-primary" />
                      )}
                      <span className={`font-medium ${!message.read ? 'text-foreground' : 'text-muted-foreground'}`}>
                        {message.name}
                      </span>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {new Date(message.createdAt).toLocaleDateString('ar-SA')}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-2">{message.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Message Detail */}
        <div className="lg:col-span-2">
          {selectedMessage ? (
            <div className="bg-card rounded-xl border border-border p-6">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h2 className="text-xl font-bold text-foreground">{selectedMessage.name}</h2>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                    <span className="flex items-center gap-1">
                      <Phone className="h-4 w-4" />
                      <span dir="ltr">{selectedMessage.phone}</span>
                    </span>
                    <span>
                      {new Date(selectedMessage.createdAt).toLocaleDateString('ar-SA', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-destructive hover:text-destructive"
                    onClick={() => handleDelete(selectedMessage.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              
              <div className="bg-muted rounded-lg p-4">
                <p className="text-foreground whitespace-pre-wrap leading-relaxed">
                  {selectedMessage.message}
                </p>
              </div>

              <div className="mt-6 flex gap-4">
                <a
                  href={`tel:${selectedMessage.phone}`}
                  className="flex-1"
                >
                  <Button variant="outline" className="w-full">
                    <Phone className="ml-2 h-4 w-4" />
                    اتصال
                  </Button>
                </a>
                <a
                  href={`https://wa.me/${selectedMessage.phone.replace(/[^0-9]/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1"
                >
                  <Button className="w-full">
                    <MessageSquare className="ml-2 h-4 w-4" />
                    واتساب
                  </Button>
                </a>
              </div>
            </div>
          ) : (
            <div className="bg-card rounded-xl border border-border p-12 text-center">
              <MessageSquare className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium text-foreground mb-2">اختاري رسالة للعرض</h3>
              <p className="text-sm text-muted-foreground">
                اضغطي على أي رسالة من القائمة لعرض تفاصيلها
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
