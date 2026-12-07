import { UserRound, Bell, LogOut, Mail, Phone, MapPin } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { useState, useEffect } from "react";
import { getProfile } from "../services/eventService.js";

export function OrganizerProfile () {
    const [profileInfo, setProfile] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    
        useEffect (() => {
            const loadProfile = async () => {
                try {
                    const profile = await getProfile();
                    setProfile(profile);
                }
                catch(error) {
                    setError(error.message);
                }
                finally {
                    setLoading(false);
                }
            }
            loadProfile();
        },[]);
    const navigate = useNavigate();
   return (
    <div className="min-h-screen w-full bg-[#f6f5fb] text-[#1f1b3a]">

        <header className="flex items-center juprofileInfo
profileInfostify-between px-6 sm:px-10 py-3 bg-white border-b border-[#dcd9ec]">
            <button type="button" onClick={() => navigate("/")} className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-full bg-[#4b3ba8] text-white grid place-items-center font-bold">
                    E
                </span>
                <span className="font-bold text-lg">YourAppName</span>
            </button>

            <div className="flex gap-3">
                <button type="button" aria-label="Profile" onClick={() => navigate("/profile")} className="w-10 h-10 rounded-full border border-[#dcd9ec] grid place-items-center hover:bg-[#f6f5fb]">
                    <UserRound size={18} />
                </button>
                <button type="button" aria-label="Notifications" onClick={() => navigate("/notifications")} className="w-10 h-10 rounded-full border border-[#dcd9ec] grid place-items-center hover:bg-[#f6f5fb]">
                    <Bell size={18} />
                </button>
                <button type="button" aria-label="Log out" className="w-10 h-10 rounded-full border border-[#dcd9ec] grid place-items-center hover:bg-[#f6f5fb]">
                    <LogOut size={18} />
                </button>
            </div>
        </header>

        <main className="w-full max-w-[760px] mx-auto py-10 px-5 flex flex-col gap-6">

            {/* Profile summary */}
            <section className="bg-white border border-[#dcd9ec] rounded-xl p-6 flex flex-col sm:flex-row items-center gap-5">
                <div className="w-20 h-20 rounded-full bg-[#4b3ba8] text-white grid place-items-center text-2xl font-bold shrink-0">
                    FZ
                </div>
                <div className="text-center sm:text-left">
                    <h1 className="text-2xl font-bold">{profileInfo.name}</h1>
                    <p className="text-sm text-[#6b6788]">Organizer</p>
                </div>
            </section>

            {/* Stats */}
            <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white border border-[#dcd9ec] rounded-xl p-5 text-center">
                    <p className="text-3xl font-bold text-[#4b3ba8]">12</p>
                    <p className="text-sm text-[#6b6788] mt-1">Events created</p>
                </div>
                <div className="bg-white border border-[#dcd9ec] rounded-xl p-5 text-center">
                    <p className="text-3xl font-bold text-[#4b3ba8]">3</p>
                    <p className="text-sm text-[#6b6788] mt-1">Upcoming events</p>
                </div>
                <div className="bg-white border border-[#dcd9ec] rounded-xl p-5 text-center">
                    <p className="text-3xl font-bold text-[#4b3ba8]">1480</p>
                    <p className="text-sm text-[#6b6788] mt-1">Total guests</p>
                </div>
            </section>

            {/* Information (read only) */}
            <section className="bg-white border border-[#dcd9ec] rounded-xl p-6 sm:p-7 flex flex-col gap-5">
                <h2 className="text-lg font-bold">About</h2>

                <p className="text-[#1f1b3a]">
                    Event organizer specialized in weddings and private parties.
                </p>

                <ul className="flex flex-col gap-4 text-sm">
                    <li className="flex items-center gap-3">
                        <Mail size={18} className="text-[#4b3ba8]" />
                        <span>{profileInfo.email}</span>
                    </li>
                    <li className="flex items-center gap-3">
                        <Phone size={18} className="text-[#4b3ba8]" />
                        <span>{profileInfo.number}</span>
                    </li>
                    <li className="flex items-center gap-3">
                        <MapPin size={18} className="text-[#4b3ba8]" />
                        <span>Casablanca</span>
                    </li>
                </ul>
            </section>
        </main>
    </div>
);

}