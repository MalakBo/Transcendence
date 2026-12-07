import { Button } from "@/components/ui/button";
import { Plus, TableIcon } from "lucide-react";
import {
    Tabs,
    TabsList,
    TabsTrigger,
    TabsContent
} from "@/components/ui/tabs";
import { useState, useEffect } from "react";
import { getMyEvents, getUpComingEvents, getPastEvents } from "../services/eventService";


export function MyEvents () {
    const [events, setEvents] = useState([]);
    const [upcomingEvents, setUpcomingEvents] = useState([]);
    const [pastEvents, setPastEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect (() => {
            const loadEvents = async () => {
                try
                {
                    const allEvents = await getMyEvents();
                    const upCominEveents = await getUpComingEvents();
                    const pastEvents = await getPastEvents();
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
    }, [])
    return (
        <>
            <div className="flex justify-between items-center w-full">
                <div>
                    <h1 className="text-3xl font-bold">
                        My Events
                    </h1>
                    <p className="text-sm mt-2">
                        Manage and track all your events in one place.
                    </p>
                </div>

                <Button>
                    <Plus />
                    Create Event
                </Button>
            </div>
            <div>
                <Tabs defaultValue="all">
                    <TabsList>
                        <TabsTrigger value="all" className="flex-1 rounded-none border-0 border-b-2 border-b-white
                            data-[state=active]:border-b-[#000000]
                            data-[state=active]:text-[#000000]
                            data-[state=active]:bg-transparent
                            data-[state=active]:shadow-none">
                            All Events
                        </TabsTrigger>
                        <TabsTrigger value="upcoming" className="flex-1 rounded-none border-0 border-b-2 border-b-white
                            data-[state=active]:border-b-[#000000]
                            data-[state=active]:text-[#000000]
                            data-[state=active]:bg-transparent
                            data-[state=active]:shadow-none">
                            Upcoming Events
                        </TabsTrigger>
                        <TabsTrigger value="past" className="flex-1 rounded-none border-0 border-b-2 border-b-white
                            data-[state=active]:border-b-[#000000]
                            data-[state=active]:text-[#000000]
                            data-[state=active]:bg-transparent
                            data-[state=active]:shadow-none">
                            Past Events
                        </TabsTrigger>
                    </TabsList>
                    <TabsContent value="all">
                        <div className="grid grid-cols-3 gap-4 mt-6">
                            {events.map(event => (
                                <h2 key={event.id}>{event.title}</h2>
                            ))}
                        </div>
                    </TabsContent>

                    <TabsContent value="upcoming">
                        <div className="grid grid-cols-3 gap-4 mt-6">
                            {upcomingEvents.map(event => (
                                <h2 key={event.id}>{event.title}</h2>
                            ))}
                        </div>
                    </TabsContent>

                    <TabsContent value="past">
                        <div className="grid grid-cols-3 gap-4 mt-6">
                            {pastEvents.map(event => (
                                <h2 key={event.id}>{event.title}</h2>
                            ))}
                        </div>
                    </TabsContent>
                </Tabs>
            </div>
        </>
        )
}