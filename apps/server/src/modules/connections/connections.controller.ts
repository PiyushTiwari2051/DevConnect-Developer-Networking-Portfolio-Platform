import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middleware/auth.middleware';
import * as ConnectionsService from './connections.service';
import { ApiResponse } from '../../utils/ApiResponse';
import { ApiError } from '../../utils/ApiError';

export async function sendRequest(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { addresseeId } = req.body;
    if (!addresseeId) throw ApiError.badRequest('addresseeId is required');

    const connection = await ConnectionsService.sendConnectionRequest(req.user!.id, addresseeId);
    res.status(201).json(ApiResponse.created(connection, 'Request sent'));
  } catch (err) {
    next(err);
  }
}

export async function respond(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { connectionId } = req.params;
    const { action } = req.body; // 'ACCEPTED' | 'REJECTED'

    if (action !== 'ACCEPTED' && action !== 'REJECTED') {
      throw ApiError.badRequest('Invalid action');
    }

    const connection = await ConnectionsService.respondToRequest(connectionId, req.user!.id, action);
    res.json(ApiResponse.ok(connection, `Request ${action.toLowerCase()}`));
  } catch (err) {
    next(err);
  }
}

export async function getConnections(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const connections = await ConnectionsService.getMyConnections(req.user!.id);
    res.json(ApiResponse.ok(connections));
  } catch (err) {
    next(err);
  }
}

export async function getPending(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const pending = await ConnectionsService.getPendingRequests(req.user!.id);
    res.json(ApiResponse.ok(pending));
  } catch (err) {
    next(err);
  }
}

export async function getSent(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const sent = await ConnectionsService.getSentRequests(req.user!.id);
    res.json(ApiResponse.ok(sent));
  } catch (err) {
    next(err);
  }
}

export async function remove(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { connectionId } = req.params;
    const result = await ConnectionsService.removeConnection(req.user!.id, connectionId);
    res.json(ApiResponse.ok(result, 'Connection removed'));
  } catch (err) {
    next(err);
  }
}
