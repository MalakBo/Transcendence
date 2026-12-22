import { ShieldCheck } from "lucide-react";
import LegalPageLayout from "../components/LegalPageLayout";

const sections = [
    {
        id: "introduction",
        title: "Introduction",
        paragraphs: [
            "EventMatch is an educational web application developed as part of the ft_transcendence project. It connects event organizers with service providers and supports event management, bookings, social connections and communication.",
            "This Privacy Policy explains what information is processed when you use the platform, why it is used and how it is handled."
        ]
    },
    {
        id: "account-information",
        title: "Account and Personal Information",
        paragraphs: [
            "When you register or update your account, EventMatch processes information such as your name, email address, password, account role and account status.",
            "Depending on the information you provide, the platform may also process your profile picture, cover image, location and description.",
            "Account information is used for authentication, identification, access control and account management."
        ]
    },
    {
        id: "profiles",
        title: "Organizer and Provider Profiles",
        paragraphs: [
            "Organizers may provide profile descriptions, locations, profile pictures and cover images.",
            "Service providers may provide business names, descriptions, locations, website addresses, logos, cover images, service categories, service descriptions, prices and service images.",
            "Profile and service information may be displayed to other users according to the platform's access rules. Uploaded images may also be accessible through their image URLs."
        ]
    },
    {
        id: "events",
        title: "Event Information",
        paragraphs: [
            "When organizers create events, the platform processes event titles, descriptions, dates, locations, budgets, guest counts, images and required services.",
            "Event information is made available through the platform according to its access rules so that service providers can discover relevant opportunities.",
            "Users should avoid including confidential or unnecessary personal information in event descriptions and uploaded images."
        ]
    },
    {
        id: "bookings",
        title: "Booking Requests",
        paragraphs: [
            "The booking system processes information about the selected event, service, request initiator, booking status and messages exchanged during the booking process.",
            "This information allows organizers and providers to send, receive, accept and reject booking requests.",
            "Booking information is available to the relevant participants and is processed to maintain the booking history and support platform operations."
        ]
    },

    {
    id: "analytics",
    title: "Activity and Insights",
    paragraphs: [
        "EventMatch uses existing booking information to generate activity statistics for organizers and service providers.",
        "These statistics may include total requests, accepted and pending bookings, acceptance rates, recent incoming requests and monthly booking activity.",
        "The insights feature helps users monitor their own activity and is based on booking records available to their accounts."
    ]
    },
    {
        id: "friendships",
        title: "Friendships and Social Connections",
        paragraphs: [
            "The friendship system processes information about friend requests, their senders and recipients, and the status of social connections.",
            "This information supports the management of friendships and interactions between registered users."
        ]
    },
    {
        id: "chat",
        title: "Chat and Communication",
        paragraphs: [
            "The messaging system processes conversation identifiers, participant information, message content, read status and associated timestamps.",
            "Messages are stored to support conversations and message history. Communication data is intended for the relevant conversation participants, subject to authorized technical access needed to operate the platform.",
            "Users should not share passwords, financial information or other sensitive personal information through chat."
        ]
    },
    {
        id: "notifications",
        title: "Notifications and Online Presence",
        paragraphs: [
            "EventMatch processes notification information related to supported activities, including booking requests, booking decisions, event changes and social interactions.",
            "Notification records may include sender and recipient identifiers, messages, related records, timestamps and read status.",
            "Online presence information is processed to support real-time communication and indicate user availability."
        ]
    },
    {
        id: "authentication",
        title: "Cookies and Authentication",
        paragraphs: [
            "EventMatch uses authentication cookies to maintain user sessions and identify authenticated requests.",
            "Passwords for accounts using password-based authentication are stored as password hashes rather than plain-text passwords."
        ]
    },
    {
        id: "data-usage",
        title: "How We Use Information",
        paragraphs: [
            "Information is processed to authenticate users, manage accounts, display profiles and services, organize events, manage bookings, support friendships, enable communication and provide platform notifications.",
            "Information is also used to enforce access permissions, maintain application functionality and investigate technical or security issues."
        ]
    },
    {
        id: "security",
        title: "Data Storage and Security",
        paragraphs: [
            "Application information is stored in a PostgreSQL database, while uploaded files are stored using the application's configured file storage.",
            "The platform uses authentication, role-based access controls and HTTPS to help protect information and restrict unauthorized access.",
            "Authorized administrators have access to account management information necessary to perform administrative tasks. No technical security measure can guarantee absolute protection."
        ]
    },
    {
        id: "retention",
        title: "Data Retention and Account Management",
        paragraphs: [
            "Information may remain stored while an account exists or while it is needed to maintain associated application records.",
            "Users can manage supported profile information through their accounts. Authorized administrators may deactivate, reactivate or delete eligible accounts.",
            "Account deactivation restricts access to the platform and disconnects active real-time connections, but does not automatically erase associated information.",
            "Account, event and service deletion may be restricted when associated records or booking history exist.",
            "When supported images are replaced or removed, the application attempts to remove the corresponding old uploaded files."
        ]
    },
    {
        id: "contact",
        title: "Policy Changes and Contact",
        paragraphs: [
            "This policy may be updated when the platform's features or data-handling practices change.",
            "Questions or concerns about personal information should be directed to the EventMatch project team responsible for the application."
        ]
    }
];

export default function PrivacyPolicyPage() {
    return (
        <LegalPageLayout
            title="Privacy Policy"
            description="Learn how EventMatch collects, uses and protects information when you interact with our platform."
            icon={ShieldCheck}
            sections={sections}
        />
    );
}