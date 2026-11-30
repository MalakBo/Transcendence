import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Menu } from "lucide-react";
import { Button, buttonVariants } from "../ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "../ui/sheet";
import { Logout } from "../../features/auth/components/logout/Logout";

const links = [
  { label: "Home", href: "/" },
  { label: "Friends", href: "/friends" },
  { label: "Requests", href: "/requests" },
];

function NavItem({ href, label, onClick, className = "" }) {
  return (
    <NavLink
      to={href}
      end={href === "/"}
      onClick={onClick}
      className={({ isActive }) =>
        `${buttonVariants({ variant: isActive ? "secondary" : "ghost" })} ${className}`
      }
    >
      {label}
    </NavLink>
  );
}

function DesktopLinks() {
  return (
    <nav className="hidden items-center gap-1 md:flex">
      {links.map((link) => (
        <NavItem key={link.href} {...link} />
      ))}
      <Logout />
    </nav>
  );
}

function MobileMenu() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open menu">
          <Menu />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-64">
        <SheetTitle className="sr-only">Menu</SheetTitle>
        <nav className="mt-10 flex flex-col gap-1 px-4">
          {links.map((link) => (
            <NavItem key={link.href} {...link} onClick={close} className="justify-start" />
          ))}
          <div className="my-2 border-t" />
          <Logout className="justify-start" onLogout={close} />
        </nav>
      </SheetContent>
    </Sheet>
  );
}

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
        <Link to="/" className="text-lg font-semibold tracking-tight">
          Transcendence
        </Link>
        <DesktopLinks />
        <MobileMenu />
      </div>
    </header>
  );
}