import { User } from './user.types';

export type ConnectionStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED';

export interface Connection {
  id: string;
  status: ConnectionStatus;
  requesterId: string;
  addresseeId: string;
  requester: Pick<User, 'id' | 'username' | 'displayName' | 'avatarUrl'>;
  addressee: Pick<User, 'id' | 'username' | 'displayName' | 'avatarUrl'>;
  createdAt: string;
}
