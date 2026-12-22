import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { ShieldCheck } from "lucide-react";
import { Link, NavLink } from "react-router-dom";
import { CalendarDays, Home, Inbox, Menu, MessageSquare, Store, User, Users, Zap } from "lucide-react";
import { Button, buttonVariants } from "../ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "../ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { Logout } from "../../features/auth/components/Logout";
import NotificationBell from "../../features/notifications/components/NotificationBell";


// Pages that change depending on the user's role
const roleLinks = {
  PROVIDER: {
    home: "/events",
    main: { label: "Events", href: "/events", icon: CalendarDays },
    profile: "/providers/me",
  },
  ORGANIZER: {
    home: "/organizer/home",
    main: { label: "Providers", href: "/services", icon: Store },
    profile: "/organizer/me",
  },
};

// Returns the navbar links for the logged-in user
function useNavLinks() {
  const { user } = useAuth();
  const role = roleLinks[user?.role];

  if (!role) {
    return { home: "/", links: [], profileLink: null };
  }

  const links = [];

  if (role.home !== role.main.href) {
    links.push({ label: "Home", href: role.home, icon: Home });
  }

  links.push(
    role.main,
    { label: "Friends", href: "/friends", icon: Users },
    { label: "Requests", href: "/bookings", icon: Inbox },
    { label: "Chat", href: "/chat", icon: MessageSquare }
  );

  return {
    home: role.home,
    links,
    profileLink: { label: "Profile", href: role.profile, icon: User },
  };
}

const links = [
  { label: "Feed", href: "/", icon: Home },
  { label: "Friends", href: "/friends", icon: Users },
  { label: "Requests", href: "/bookings", icon: Inbox },
  { label: "Conversations", href: "/conversations", icon: MessageSquare },
];

const profileLink = { label: "Profile", href: "/providers/me", icon: User };

function Brand({ onClick }) {
  const { home } = useNavLinks();
  return (
    <Link to={home} onClick={onClick} className="flex items-center gap-2 text-lg font-semibold">
      <Zap className="size-5" />
      EventMatch
    </Link>
  );
}

function NavItem({ href, label, icon: Icon, iconOnly = false, onClick, className = "" }) {
  return (
    <NavLink
      to={href}
      end={href === "/"}
      onClick={onClick}
      aria-label={label}
      title={iconOnly ? label : undefined}
      className={({ isActive }) =>
        `${buttonVariants({
          variant: isActive ? "secondary" : "ghost",
          size: iconOnly ? "icon" : "sm",
        })} ${className}`
      }
    >
      <Icon className="size-5" />
      {!iconOnly && label}
    </NavLink>
  );
}

function DesktopLinks() {
  const { links } = useNavLinks();
  return (
    <nav className="hidden items-center gap-8 md:flex">
      {links.map((link) => (
        <NavItem key={link.href} {...link} iconOnly />
      ))}
    </nav>
  );
}

function ProfileMenu() {
  const { profileLink } = useNavLinks();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Profile menu" title="Profile">
          <User className="size-5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuLabel>My account</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {profileLink && (
          <>
            <DropdownMenuItem asChild>
              <Link to={profileLink.href}>
                <User />
                {profileLink.label}
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
          </>
        )}
        <Logout className="w-full justify-start" />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function MobileMenu() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const { links, profileLink } = useNavLinks();
  const allLinks = profileLink ? [...links, profileLink] : links;

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open menu">
          <Menu className="size-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-64">
        <SheetTitle className="sr-only">Menu</SheetTitle>
        <nav className="mt-10 flex flex-col gap-1 px-4">
          {allLinks.map((link) => (
            <NavItem key={link.href} {...link} onClick={close} className="justify-start" />
          ))}
          <div className="my-2 border-t" />
          <Logout className="justify-start" onLogout={close} />
        </nav>
      </SheetContent>
    </Sheet>
  );
}
// by basma
function AdminNavbar() {
    return (
        <header className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur">
            <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
                <Brand />

                <div className="flex items-center gap-3">
                    <NavItem
                        href="/admin/users"
                        label="Users"
                        icon={Users}
                    />

                    <div className="hidden items-center gap-2 text-sm text-primary sm:flex">
                        <ShieldCheck className="size-4" />
                        Admin
                    </div>

                    <Logout />
                </div>
            </div>
        </header>
    );
}

export function Navbar() {
//  by basma
  const { user } = useAuth();
  if(user?.role == "ADMIN")
      return <AdminNavbar />;
  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#ded0d3] bg-white text-[#65152d]">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
        <Brand />
        <div className="flex items-center gap-8">
          <DesktopLinks />
          {/* NOTIFICATIONS added */}
          <NotificationBell />
          <div className="hidden md:block">
            <ProfileMenu />
          </div>
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}