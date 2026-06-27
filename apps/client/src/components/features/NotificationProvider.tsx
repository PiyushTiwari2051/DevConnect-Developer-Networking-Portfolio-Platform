import React, { createContext, useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useSocket } from '../../hooks/useSocket';
import { useToast } from '../../hooks/useToast';
import { useAuthStore } from '../../store/authStore';

export const NotificationContext = createContext<any>(null);

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const socket = useSocket();
  const queryClient = useQueryClient();
  const { addToast } = useToast();
  const { isAuthenticated } = useAuthStore();

  useEffect(() => {
    if (!socket || !isAuthenticated) return;

    const handleNewNotification = (notification: any) => {
      // Invalidate query caches so UI lists are fresh
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['connections'] });
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      
      addToast(notification.message, 'info');
    };

    const handleConnectionRequest = () => {
      queryClient.invalidateQueries({ queryKey: ['connections', 'pending'] });
    };

    const handleConnectionAccepted = () => {
      queryClient.invalidateQueries({ queryKey: ['connections', 'list'] });
      queryClient.invalidateQueries({ queryKey: ['connections', 'pending'] });
    };

    socket.on('notification:new', handleNewNotification);
    socket.on('connection:request', handleConnectionRequest);
    socket.on('connection:accepted', handleConnectionAccepted);

    return () => {
      socket.off('notification:new', handleNewNotification);
      socket.off('connection:request', handleConnectionRequest);
      socket.off('connection:accepted', handleConnectionAccepted);
    };
  }, [socket, isAuthenticated, queryClient, addToast]);

  return (
    <NotificationContext.Provider value={{}}>
      {children}
    </NotificationContext.Provider>
  );
}
