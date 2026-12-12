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
            "When you register or update your account, the platform processes information such as your name, email address, password, phone number and profile information, depending on the information you provide.",
            "Your account role determines the features and actions available to you. Account information is used for authentication, identification and account management."
        ]
    },
    {
        id: "profiles",
        title: "Organizer and Provider Profiles",
        paragraphs: [
            "Organizers may provide profile information, descriptions and images. Service providers may provide business information, service descriptions, prices, portfolio images and other professional details.",
            "Profile and service information may be displayed to other authorized users to help them discover and evaluate potential collaborators."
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
            "The messaging system processes conversation identifiers, participant information, message content and associated timestamps.",
            "Messages are stored to support conversations and message history. Communication data is intended for the relevant conversation participants, subject to authorized technical access needed to operate the platform.",
            "Users should not share passwords, financial information or other sensitive personal information through chat."
        ]
    },
    {
        id: "notifications",
        title: "Notifications and Online Presence",
        paragraphs: [
            "The platform processes information about supported user activities to provide notifications and updates related to platform interactions.",
            "Notifications help users stay informed about relevant activity involving their accounts and interactions with other users.",
            "Online presence information may be processed and displayed to support real-time communication and indicate user availability."
        ]
    },
    {
        id: "reviews",
        title: "Reviews and Ratings",
        paragraphs: [
            "When users submit reviews, the platform processes ratings, written feedback and information linking the review to the relevant users or booking.",
            "Reviews may be displayed to authorized users to help them evaluate service providers and make informed decisions."
        ]
    },
    {
        id: "authentication",
        title: "Cookies and Authentication",
        paragraphs: [
            "EventMatch uses authentication cookies to maintain user sessions and identify authenticated requests.",
            "Passwords for accounts using password-based authentication are stored as password hashes rather than plain-text passwords.",
            "Users may also authenticate through Google. When Google authentication is used, the platform processes account information supplied through the authentication process. Google's handling of information is governed by its own privacy policy."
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
            "Users can manage supported profile information through their account. Administrators may deactivate accounts or delete eligible accounts using the available administrative functionality.",
            "Account deactivation does not automatically erase associated information. Deletion may be restricted when an account has related events, bookings, messages or other application records."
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