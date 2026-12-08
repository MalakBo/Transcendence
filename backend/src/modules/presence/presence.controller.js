import getOnlineFriendIds from "./presence.service.js";

const fail = (res, e) =>
  res.status(e.message === "forbidden" ? 403 : 400).json({ error: e.message });

export const onlineFriends = async(req, res) =>
{
    try{
        res.json(await getOnlineFriendIds(req.user.id));
    }
    catch(e)
    {
        fail(res, e);
    }
}
