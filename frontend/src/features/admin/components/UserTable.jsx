import { Eye, Pencil, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
    Avatar,
    AvatarImage,
    AvatarFallback
} from "@/components/ui/avatar";

import { getImageUrl } from "@/services/api";

export default function UserTable({
    users,
    onView,
    onEdit,
    onDelete,
    loading = false
}) {
    if (users.length === 0) {
        return (
            <div className="py-12 text-center text-muted-foreground">
                No users found.
            </div>
        );
    }

    return (
        <div className="w-full overflow-x-auto">
            <table className="w-full text-left text-sm">
                <thead className="border-b bg-muted/50">
                    <tr>
                        <th scope="col" className="p-4">User</th>
                        <th scope="col" className="p-4">Role</th>
                        <th scope="col" className="p-4">Status</th>
                        <th scope="col" className="p-4">Phone</th>
                        <th scope="col" className="p-4">Actions</th>
                    </tr>
                </thead>

                <tbody>
                    {users.map(user => (
                        <tr
                            key={user.id}
                            className="border-b transition-colors hover:bg-muted/30"
                        >
                            <td className="p-4">
                                <div className="flex items-center gap-3">

                                    <Avatar className="size-10 shrink-0">
                                        <AvatarImage
                                            src={getImageUrl(user.avatarUrl) || undefined}
                                            alt={user.name}
                                            className="object-cover"
                                        />

                                        <AvatarFallback className="bg-primary/10 font-semibold text-primary">
                                            {user.name
                                                .split(" ")
                                                .filter(Boolean)
                                                .slice(0, 2)
                                                .map(word => word[0])
                                                .join("")
                                                .toUpperCase()}
                                        </AvatarFallback>
                                    </Avatar>

                                    <div>
                                        <div className="font-medium">
                                            {user.name}
                                        </div>

                                        <div className="text-xs text-muted-foreground">
                                            {user.email}
                                        </div>
                                    </div>
                                </div>
                            </td>

                            <td className="p-4">
                                <Badge
                                    variant={
                                        user.role === "ADMIN"
                                            ? "default"
                                            : "secondary"
                                    }
                                >
                                    {user.role}
                                </Badge>
                            </td>

                            <td className="p-4">
                                <Badge
                                    variant="outline"
                                    className={
                                        user.isActive
                                            ? "border-green-200 bg-green-50 text-green-700"
                                            : "bg-muted text-muted-foreground"
                                    }
                                >
                                    {user.isActive
                                        ? "Active"
                                        : "Inactive"}
                                </Badge>
                            </td>

                            <td className="whitespace-nowrap p-4">
                                {user.phone || "—"}
                            </td>

                            <td className="p-4">
                                <div className="flex items-center gap-1">
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        title="View user"
                                        aria-label={`View ${user.name}`}
                                        disabled={loading}
                                        onClick={() => onView(user)}
                                    >
                                        <Eye className="size-4" />
                                    </Button>

                                    {user.role !== "ADMIN" && (
                                        <>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                title="Edit user"
                                                aria-label={`Edit ${user.name}`}
                                                disabled={loading}
                                                onClick={() => onEdit(user)}
                                            >
                                                <Pencil className="size-4" />
                                            </Button>

                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                title="Delete user"
                                                aria-label={`Delete ${user.name}`}
                                                className="text-destructive"
                                                disabled={loading}
                                                onClick={() => onDelete(user)}
                                            >
                                                <Trash2 className="size-4" />
                                            </Button>
                                        </>
                                    )}
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
