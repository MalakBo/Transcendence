import { apiRequest }   from "../../../services/api.js";

const BASE_URL = "/api/admin/users";


export function getUsers()
{
    return apiRequest(BASE_URL, {
        method: "GET"
    });
}

export function getUser(id)
{
    return apiRequest(`${BASE_URL}/${id}`,{
        method: "GET"
    });
}
export function createUser(data) {
    return apiRequest(BASE_URL, {
        method: "POST",
        body: data
    });
}
export function updateUser(id, data)
{
    return apiRequest(`${BASE_URL}/${id}`, {
        method: "PATCH",
        body: data
    });
}

export function deleteUser(id)
{
    return apiRequest(`${BASE_URL}/${id}`,{
        method: "DELETE"
    });
}

export function uploadUserImage(id, file) {
    const body = new FormData();

    body.append("file", file);

    return apiRequest(`${BASE_URL}/${id}/avatar`, {
        method: "PATCH",
        body
    });
}