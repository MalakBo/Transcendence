import { Badge } from "@/components/ui/badge";
import { CalendarDays, MapPin, ArrowUpRight } from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useState, useEffect } from "react";
import { getMyEvents, getUpComingEvents, getPastEvents } from "../services/eventService";
import { useNavigate } from "react-router-dom";

export function MyEvents({ compact = false, organizerId, isOwner = true }) {
    const navigate = useNavigate();
    const [events, setEvents] = useState([]);
    const [upcomingEvents, setUpcomingEvents] = useState([]);
    const [pastEvents, setPastEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect (() => {
            const loadEvents = async () => {
                try
                {
                    const allEvents = await getMyEvents(organizerId);
                    const upCominEveents = await getUpComingEvents(organizerId);
                    const pastEvents = await getPastEvents(organizerId);
                    setEvents(allEvents);
                    setUpcomingEvents(upCominEveents);
                    setPastEvents(pastEvents);
                }
                catch (error) {
                    setError(error.message);
                }
                finally {
                    setLoading(false);
                }
        };
        loadEvents();
    }, [organizerId])
        return (
        <>
            <Tabs defaultValue="all" className="mt-4">
            <TabsList className="h-auto justify-start gap-2 bg-transparent p-0">
                {[
                    ["all", "All Events", events],
                    ["upcoming", "Upcoming Events", upcomingEvents],
                    ["past", "Past Events", pastEvents],
                ].map(([key, label, list])  => (
                    <TabsTrigger
                    key={key}
                    value={key}
                    className="rounded-lg border border-[#e7d9cc] px-4 py-2 text-sm
                        data-[state=active]:border-[#5D1C34] data-[state=active]:bg-[#5D1C34]
                        data-[state=active]:text-white data-[state=active]:shadow-none"
                    >
                    {label} ({list.length})
                    </TabsTrigger>
                ))}
            </TabsList>
            {[
                ["all", events],
                ["upcoming", upcomingEvents],
                ["past", pastEvents],
            ].map(([key, list]) => (
                <TabsContent key={key} value={key}>
                <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
                    {list.length === 0 && (
                    <p className="text-sm text-muted-foreground">No events here yet.</p>
                    )}
                    {list.map((event) => (
                    <div key={event.id} className="flex overflow-hidden rounded-xl border border-[#efe6dc] bg-white shadow-sm">
                        {event.images?.length > 0 ? (
                            <img
                                src={event.images[0]}
                                alt={event.title}
                                className="h-32 w-40 shrink-0 object-cover"
                            />
                        ) : (
                            <div className="flex h-32 w-40 shrink-0 items-center justify-center bg-[#faf6f1]">
                                <span className="text-sm text-gray-400">No image</span>
                            </div>
                        )}
                        <div className="flex flex-1 flex-col justify-between p-4">
                        <div>
                            <h3 className="font-serif text-base font-semibold">{event.title}</h3>
                            <p className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
                            <CalendarDays size={14} className="text-[#5D1C34]" />
                            {event.date ? new Date(event.date).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" }) : "No date"}
                            </p>
                            <p className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
                            <MapPin size={14} className="text-[#5D1C34]" />
                            {event.location || "No location"}
                            </p>
                        </div>
                        <div className="flex items-center justify-between">
                            <Badge className="bg-[#f1dfe5] text-[#5D1C34] hover:bg-[#f1dfe5]">
                            {event.status || "Upcoming"}
                            </Badge>
                            <button onClick={() => navigate(`/view-event/${event.id}`)} className="grid size-8 place-items-center rounded-full border border-[#e7d9cc] text-[#5D1C34] hover:bg-[#faf6f1]">
                            <ArrowUpRight size={16} />
                            </button>
                        </div>
                        </div>
                    </div>
                    ))}
                </div>
                </TabsContent>
            ))}
            </Tabs>
        </>
        );
}