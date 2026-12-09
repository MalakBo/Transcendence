import { getOnlineFriendIds } from "./presence.service.js";

export const onlineFriends = async (req, res) =>
{
    try {
        const ids = await getOnlineFriendIds(req.user.id);
        res.json({ ids });
    }
    catch (e)
    {
        res.status(500).json({ error: e.message });
    }
};