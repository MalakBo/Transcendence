import * as friendshipService from '../services/friendship.service.js';

export async function sendRequest(req, res) {
    const friendship = await friendshipService.sendRequest(req.user.id, req.body.receiverId);
    res.status(201).json(friendship);
}