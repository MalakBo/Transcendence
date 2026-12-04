import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { patchProfile } from "../services/updateProfile.js";

export function EditProfile () {
    const navigate = useNavigate(); // React hook
    const [profileInfo, setProfileInfo] = useState({});
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    async function handleSubmet(event) {
        event.preventDefault();
        setLoading(true);
        setError(null);
        try{
            await patchProfile(profileInfo);
            navigate("/events");
        }
        catch (error) {
            setError(error.message);
        }
        finally {
            setLoading(false);
        }
    }
    return (
        <div className="min-h-screen bg-[#f6f5fb] p-8">
            <div className="mx-auto max-w-2xl rounded-xl bg-white p-8 shadow-sm">

                <h1 className="mb-2 text-2xl font-bold text-[#1f1b3a]">
                    Edit Profile
                </h1>

                <p className="mb-8 text-gray-500">
                    Update your personal information.
                </p>

                <form onSubmit={handleSubmet} className="space-y-5">

                    <div>
                        <label className="mb-2 block font-medium">Full Name</label>
                        <input
                            type="text"
                            placeholder="Enter your name"
                            value={profileInfo.name || ""}
                            onChange={(event) => setProfileInfo({
                                ...profileInfo,
                                name: event.target.value
                            })}
                            className="w-full rounded-lg border p-3"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block font-medium">Phone Number</label>
                        <input
                            type="tel"
                            placeholder="06XXXXXXXX"
                            value={profileInfo.phone || ""}
                            onChange={(event) => setProfileInfo({
                                ...profileInfo,
                                phone: event.target.value
                            })}
                            className="w-full rounded-lg border p-3"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block font-medium">Avatar URL</label>
                        <input
                            type="url"
                            placeholder="https://example.com/avatar.jpg"
                            value={profileInfo.avatarUrl || ""}
                            onChange={(event) => setProfileInfo({
                                ...profileInfo,
                                avatarUrl: event.target.value
                            })}
                            className="w-full rounded-lg border p-3"
                        />
                    </div>

                    <div className="flex justify-end gap-3 pt-4">
                        <button
                            type="button"
                            className="rounded-lg border px-5 py-2"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className="rounded-lg bg-purple-600 px-5 py-2 text-white"
                        >
                            Save Changes
                        </button>
                    </div>

                </form>
            </div>
        </div>
    );

}