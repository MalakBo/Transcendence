import { useState } from "react";
import { PatchEvent } from "../services/updateEvent.js";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function EditEvent({ eventDetail, onClose, onUpdated }) {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const navigate = useNavigate();
    const [eventInfo, setEventInfo] = useState({
        title: eventDetail.title || "",
        eventType: eventDetail.eventType || "",
        eventDate: eventDetail.eventDate
            ? eventDetail.eventDate.slice(0, 10)
            : "",
        location: eventDetail.location || "",
        guestCount: eventDetail.guestCount ?? "",
        budget: eventDetail.budget ?? "",
        description: eventDetail.description || "",
        services: eventDetail.services || []
    });

    async function handleSubmit(event) {
        event.preventDefault();
        setLoading(true);
        setError(null);
        try {
            await PatchEvent(eventInfo, eventDetail.id);
            onUpdated({
                ...eventDetail,
                ...eventInfo
            });
            onClose();
        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-5">
            {/* Event Title */}
            <div className="space-y-2">
                <Label>Event Title</Label>
                <Input
                    type="text"
                    placeholder="Enter event title"
                    value={eventInfo.title}
                    onChange={(event) =>
                        setEventInfo({ ...eventInfo, title: event.target.value })
                    }
                />
            </div>

            {/* Event Type */}
            <div className="space-y-2">
                <Label>Event Type</Label>
                <select
                    value={eventInfo.eventType}
                    onChange={(event) =>
                        setEventInfo({ ...eventInfo, eventType: event.target.value })
                    }
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    <option value="">Select event type</option>
                    <option value="Wedding">Wedding</option>
                    <option value="Birthday">Birthday</option>
                    <option value="Conference">Conference</option>
                    <option value="Other">Other</option>
                </select>
            </div>

            {/* Event Date */}
            <div className="space-y-2">
                <Label>Event Date</Label>
                <Input
                    type="date"
                    value={eventInfo.eventDate}
                    onChange={(event) =>
                        setEventInfo({ ...eventInfo, eventDate: event.target.value })
                    }
                />
            </div>

            {/* Location */}
            <div className="space-y-2">
                <Label>Location</Label>
                <Input
                    type="text"
                    placeholder="Enter location"
                    value={eventInfo.location}
                    onChange={(event) =>
                        setEventInfo({ ...eventInfo, location: event.target.value })
                    }
                />
            </div>
            {/* Services */}
            <div className="min-w-0 space-y-2">
                <Label>Services</Label>

                <div className="grid min-w-0 grid-cols-1 gap-3 min-[400px]:grid-cols-2 sm:grid-cols-3">
                    {[
                        "Photography",
                        "Videography",
                        "Catering",
                        "Decoration",
                        "Music & DJ",
                        "Venue",
                        "Beauty & Makeup",
                        "Event planning",
                        "Transportation",
                        "Cake & Pastry",
                        "Entertainment",
                        "Other"
                    ].map((service) => (
                        <label
                            key={service}
                            className="flex min-w-0 cursor-pointer items-center gap-2 rounded-lg border border-border p-3 hover:bg-muted"
                        >
                            <input
                                type="checkbox"
                                checked={eventInfo.services.includes(service)}
                                onChange={(event) => {
                                    const services = event.target.checked
                                        ? [...eventInfo.services, service]
                                        : eventInfo.services.filter(
                                            (item) => item !== service
                                        );

                                    setEventInfo({ ...eventInfo, services });
                                }}
                                className="shrink-0 accent-primary"
                            />

                            <span className="break-words text-sm text-foreground">
                                {service}
                            </span>
                        </label>
                    ))}
                </div>
            </div>
            {/* Guest Count and Budget */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                    <Label>Guest Count</Label>
                    <Input
                        type="number"
                        value={eventInfo.guestCount}
                        onChange={(event) =>
                            setEventInfo({ ...eventInfo, guestCount: event.target.value })
                        }
                    />
                </div>
                <div className="space-y-2">
                    <Label>Budget (MAD)</Label>
                    <Input
                        type="number"
                        value={eventInfo.budget}
                        onChange={(event) =>
                            setEventInfo({ ...eventInfo, budget: event.target.value })
                        }
                    />
                </div>
            </div>

            {/* Description */}
            <div className="space-y-2">
                <Label>Description</Label>
                <textarea
                    placeholder="Describe your event"
                    rows={4}
                    value={eventInfo.description}
                    onChange={(event) =>
                        setEventInfo({ ...eventInfo, description: event.target.value })
                    }
                    className="w-full resize-y rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
                />
            </div>

            {error && (
                <p className="text-sm text-danger">{error}</p>
            )}

            {/* Actions */}
            <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-end">
                <Button type="button" variant="outline" onClick={onClose} className="w-full sm:w-auto">
                    Cancel
                </Button>

                <Button
                    type="submit"
                    disabled={loading}
                    onClick={() => navigate("/organizer/me")}
                    className="w-full sm:w-auto"
                >
                    {loading ? "Saving..." : "Save Changes"}
                </Button>
            </div>
        </form>
    );
}
