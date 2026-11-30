import { apiRequest } from "../../../services/api";

export async function userFriends() {
    return await apiRequest("friends/list", {
        method: "GET"
    });
}