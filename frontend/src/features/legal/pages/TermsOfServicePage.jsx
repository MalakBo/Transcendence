import { FileText } from "lucide-react";
import LegalPageLayout from "../components/LegalPageLayout";

const sections = [
    {
        id: "introduction",
        title: "Introduction and Acceptance",
        paragraphs: [
            "Welcome to EventMatch, an educational event management platform developed as part of the ft_transcendence project.",
            "These Terms of Service describe the rules and responsibilities associated with using the platform. By using EventMatch, you agree to follow these rules."
        ]
    },
    {
        id: "platform-purpose",
        title: "Platform Purpose",
        paragraphs: [
            "EventMatch connects event organizers with service providers and facilitates event discovery, service discovery, booking requests and communication.",
            "The platform provides tools for collaboration between users. It does not guarantee that an event will take place or that a service will be delivered."
        ]
    },
    {
        id: "accounts",
        title: "User Accounts",
        paragraphs: [
            "Users are responsible for providing accurate account information and keeping their authentication credentials confidential.",
            "Users must not impersonate other individuals, access accounts without permission or attempt to bypass authentication mechanisms.",
            "Users are responsible for their actions performed through their accounts."
        ]
    },
    {
        id: "roles",
        title: "User Roles and Permissions",
        paragraphs: [
            "Organizers can create and manage their own events, discover service providers and exchange booking requests.",
            "Service providers can manage their professional profiles and services, discover events and exchange booking requests.",
            "Administrators are responsible for authorized account management activities. Users must respect the permissions associated with their assigned role."
        ]
    },
    {
        id: "events-services",
        title: "Events and Services",
        paragraphs: [
            "Organizers are responsible for the accuracy of their event information, including dates, locations, budgets and service requirements.",
            "Service providers are responsible for the accuracy of their professional profiles, service descriptions, prices and uploaded images.",
            "Only eligible active services may be used to create new booking requests.",
            "Events and services with existing booking history cannot be deleted through the standard deletion functionality.",
            "Users must not publish misleading, fraudulent, unlawful or inappropriate content."
        ]
    },
    {
        id: "booking",
        title: "Booking Requests",
        paragraphs: [
            "Organizers may send booking requests for provider services, and providers may send booking requests for organizer events.",
            "New booking requests are subject to service availability, ownership and eligibility rules.",
            "Duplicate pending or accepted booking requests for the same event and service are not permitted.",
            "Only the recipient of a pending booking request may accept or reject it.",
            "Users must review the relevant event or service information before sending or responding to a booking request.",
            "An accepted booking records the recipient's acceptance within the platform. EventMatch does not independently guarantee service delivery, payment or fulfillment of arrangements between users."
        ]
    },

    {
    id: "analytics",
    title: "Activity and Insights",
    paragraphs: [
        "Organizers and service providers may access statistics related to their booking activity.",
        "These statistics are calculated from available booking records and are intended for informational purposes.",
        "Activity statistics do not guarantee future bookings, service quality or successful event outcomes."
    ]
    },

    {
        id: "friendships",
        title: "Friendships and Social Interactions",
        paragraphs: [
            "Users may interact with other members through the available friendship and social features.",
            "Friend requests must be used respectfully. Repeated unwanted requests, impersonation, harassment and abusive behavior are prohibited.",
            "Users must respect the privacy and personal boundaries of other members."
        ]
    },
    {
        id: "chat",
        title: "Chat and Communication",
        paragraphs: [
            "The messaging system is intended to support legitimate communication and collaboration between users.",
            "Users must not send threatening, discriminatory, abusive, fraudulent or unlawful messages.",
            "Spam, unsolicited advertising and attempts to obtain another user's confidential information are prohibited."
        ]
    },
    {
        id: "notifications",
        title: "Notifications and Online Presence",
        paragraphs: [
            "Notifications and online presence features help users remain informed about supported platform activities and communication.",
            "Users are responsible for reviewing their booking requests, messages and other relevant platform updates.",
            "Notifications and presence indicators may be delayed or temporarily unavailable and should not be treated as guarantees of another user's availability."
        ]
    },
    {
        id: "content",
        title: "User-Generated Content",
        paragraphs: [
            "Users are responsible for the descriptions, messages, images and other content they submit.",
            "Users must have the necessary permission to upload or share content belonging to other individuals or organizations.",
            "By submitting content, users permit the platform to store and display that content as necessary to provide its functionality."
        ]
    },
    {
        id: "security",
        title: "Acceptable Use and Security",
        paragraphs: [
            "Users must not attempt to bypass access restrictions, manipulate booking records, interfere with other accounts or disrupt application availability.",
            "Unauthorized access, malicious uploads, automated abuse and exploitation of application vulnerabilities are prohibited.",
            "Users should report suspected security problems to the project team."
        ]
    },
    {
        id: "administration",
        title: "Account Administration",
        paragraphs: [
            "Authorized administrators may create, update, activate, deactivate and delete eligible user accounts.",
            "Deactivated accounts are restricted from accessing the platform.",
            "Account deletion and role changes are subject to the application's data integrity rules and may be restricted when associated records exist.",
            "Administrative privileges must be used only for legitimate platform management purposes."
        ]
    },
    {
        id: "availability",
        title: "Availability and Limitations",
        paragraphs: [
            "EventMatch is an educational software project. Features may be modified, temporarily unavailable or affected by technical issues.",
            "The platform facilitates interactions between users but does not independently verify the quality of services or guarantee the successful completion of events.",
            "Users remain responsible for evaluating service providers, organizers and arrangements made through the platform."
        ]
    },
    {
        id: "changes",
        title: "Changes and Contact",
        paragraphs: [
            "These Terms of Service may be updated as the platform develops or its functionality changes.",
            "Questions concerning these terms or the use of the platform should be directed to the EventMatch project team."
        ]
    }
];

export default function TermsOfServicePage() {
    return (
        <LegalPageLayout
            title="Terms of Service"
            description="Understand the rules, responsibilities and conditions for using EventMatch."
            icon={FileText}
            sections={sections}
        />
    );
}