import { useEffect, useState } from "react";

import {
    Users,
    CalendarDays,
    Briefcase,
    ShieldCheck,
    Plus,
    Search
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

import {
    Card,
    CardContent,
    CardHeader,
    CardTitle
} from "@/components/ui/card";

import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from "@/components/ui/select";

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription
} from "@/components/ui/dialog";

import UserForm from "../components/UserForm";
import UserTable from "../components/UserTable";
import DeleteUserDialog from "../components/DeleteUserDialog";

import {
    getUsers,
    getUser,
    createUser,
    updateUser,
    deleteUser
} from "../services/adminService";

export default function AdminUsersPage() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [search, setSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState("ALL");
    const [statusFilter, setStatusFilter] = useState("ALL");

    const [formDialog, setFormDialog] = useState(null);
    const [viewUser, setViewUser] = useState(null);
    const [viewLoading, setViewLoading] = useState(false);
    const [viewError, setViewError] = useState("");
    const [userToDelete, setUserToDelete] = useState(null);

    const [saving, setSaving] = useState(false);
    const [actionError, setActionError] = useState("");

    useEffect(() => {
        let cancelled = false;

        async function loadUsers() {
            try {
                const response = await getUsers();

                if (!cancelled) {
                    setUsers(response.users);
                }
            } catch (error) {
                if (!cancelled) {
                    setError(error.message);
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        loadUsers();

        return () => {
            cancelled = true;
        };
    }, []);

    const filteredUsers = users.filter(user => {
        const query = search.trim().toLowerCase();

        const matchesSearch =
            user.name.toLowerCase().includes(query) ||
            user.email.toLowerCase().includes(query);

        const matchesRole =
            roleFilter === "ALL" ||
            user.role === roleFilter;

        const matchesStatus =
            statusFilter === "ALL" ||
            (statusFilter === "ACTIVE" && user.isActive) ||
            (statusFilter === "INACTIVE" && !user.isActive);

        return matchesSearch && matchesRole && matchesStatus;
    });

    const statistics = [
        {
            label: "Total users",
            value: users.length,
            icon: Users
        },
        {
            label: "Organizers",
            value: users.filter(
                user => user.role === "ORGANIZER"
            ).length,
            icon: CalendarDays
        },
        {
            label: "Providers",
            value: users.filter(
                user => user.role === "PROVIDER"
            ).length,
            icon: Briefcase
        },
        {
            label: "Administrators",
            value: users.filter(
                user => user.role === "ADMIN"
            ).length,
            icon: ShieldCheck
        }
    ];

    function openCreateDialog() {
        setActionError("");
        setSuccess("");
        setFormDialog({ mode: "create", user: null });
    }

    function openEditDialog(user) {
        setActionError("");
        setSuccess("");
        setFormDialog({ mode: "edit", user });
    }

    function openDeleteDialog(user) {
        setActionError("");
        setSuccess("");
        setUserToDelete(user);
    }

    async function handleView(user) {
        setViewUser(user);
        setViewLoading(true);
        setViewError("");

        try {
            const response = await getUser(user.id);
            setViewUser(response.user);
        } catch (error) {
            setViewError(error.message);
        } finally {
            setViewLoading(false);
        }
    }

    async function handleSave(data) {
        if (!formDialog || saving) return;

        setSaving(true);
        setActionError("");

        try {
            if (formDialog.mode === "create") {
                const response = await createUser(data);

                setUsers(previous => [
                    ...previous,
                    response.user
                ]);

                setSuccess("User created successfully.");
            } else {
                const response = await updateUser(
                    formDialog.user.id,
                    data
                );

                setUsers(previous =>
                    previous.map(user =>
                        user.id === response.user.id
                            ? response.user
                            : user
                    )
                );

                setSuccess("User updated successfully.");
            }

            setFormDialog(null);
        } catch (error) {
            setActionError(error.message);
        } finally {
            setSaving(false);
        }
    }

    async function handleDelete() {
        if (!userToDelete || saving) return;

        setSaving(true);
        setActionError("");

        try {
            await deleteUser(userToDelete.id);

            setUsers(previous =>
                previous.filter(
                    user => user.id !== userToDelete.id
                )
            );

            setSuccess("User deleted successfully.");
            setUserToDelete(null);
        } catch (error) {
            setActionError(error.message);
        } finally {
            setSaving(false);
        }
    }

    return (
        <section className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8">

            {/* Page header */}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold">
                        User Management
                    </h1>

                    <p className="mt-1 text-muted-foreground">
                        Manage users, roles and account permissions.
                    </p>
                </div>

                <Button
                    onClick={openCreateDialog}
                    disabled={loading || Boolean(error)}
                >
                    <Plus className="size-4" />
                    Add User
                </Button>
            </div>

            {/* Statistics */}
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                {statistics.map(stat => (
                    <Card key={stat.label}>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle className="text-sm text-muted-foreground">
                                {stat.label}
                            </CardTitle>

                            <stat.icon className="size-5 text-primary" />
                        </CardHeader>

                        <CardContent>
                            {loading ? (
                                <Skeleton className="h-8 w-16" />
                            ) : (
                                <div className="text-3xl font-bold">
                                    {error ? "—" : stat.value}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Feedback */}
            {success && (
                <div
                    role="status"
                    className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700"
                >
                    {success}
                </div>
            )}

            {error && (
                <div
                    role="alert"
                    className="rounded-lg border border-destructive/30 p-3 text-destructive"
                >
                    {error}
                </div>
            )}

            {/* User list */}
            <Card>
                <CardHeader>
                    <CardTitle>All users</CardTitle>

                    <div className="flex flex-wrap items-center gap-3 pt-3">

                        <div className="relative min-w-48 flex-1">
                            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                            <Input
                                aria-label="Search users"
                                placeholder="Search by name or email..."
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                className="pl-9"
                            />
                        </div>

                        <Select
                            value={roleFilter}
                            onValueChange={setRoleFilter}
                        >
                            <SelectTrigger aria-label="Filter by role">
                                <SelectValue />
                            </SelectTrigger>

                            <SelectContent>
                                <SelectItem value="ALL">
                                    All roles
                                </SelectItem>
                                <SelectItem value="ORGANIZER">
                                    Organizers
                                </SelectItem>
                                <SelectItem value="PROVIDER">
                                    Providers
                                </SelectItem>
                                <SelectItem value="ADMIN">
                                    Administrators
                                </SelectItem>
                            </SelectContent>
                        </Select>

                        <Select
                            value={statusFilter}
                            onValueChange={setStatusFilter}
                        >
                            <SelectTrigger aria-label="Filter by status">
                                <SelectValue />
                            </SelectTrigger>

                            <SelectContent>
                                <SelectItem value="ALL">
                                    All statuses
                                </SelectItem>
                                <SelectItem value="ACTIVE">
                                    Active
                                </SelectItem>
                                <SelectItem value="INACTIVE">
                                    Inactive
                                </SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </CardHeader>

                <CardContent>
                    {loading ? (
                        <div className="space-y-3">
                            {Array.from({ length: 4 }, (_, index) => (
                                <Skeleton
                                    key={index}
                                    className="h-14 w-full"
                                />
                            ))}
                        </div>
                    ) : !error && (
                        <>
                            <UserTable
                                users={filteredUsers}
                                onView={handleView}
                                onEdit={openEditDialog}
                                onDelete={openDeleteDialog}
                            />

                            <p className="mt-4 text-sm text-muted-foreground">
                                Showing {filteredUsers.length} of {users.length} users
                            </p>
                        </>
                    )}
                </CardContent>
            </Card>

            {/* Create / Edit dialog */}
            <Dialog
                open={Boolean(formDialog)}
                onOpenChange={open => {
                    if (!open && !saving) {
                        setFormDialog(null);
                    }
                }}
            >
                <DialogContent
                    showCloseButton={!saving}
                    className="max-h-[90vh] overflow-y-auto sm:max-w-lg"
                >
                    <DialogHeader>
                        <DialogTitle>
                            {formDialog?.mode === "edit"
                                ? "Edit user"
                                : "Create user"}
                        </DialogTitle>

                        <DialogDescription>
                            Manage account information and permissions.
                        </DialogDescription>
                    </DialogHeader>

                    {formDialog && (
                        <UserForm
                            key={formDialog.user?.id ?? "create"}
                            user={formDialog.user}
                            loading={saving}
                            error={actionError}
                            onSubmit={handleSave}
                            onCancel={() => setFormDialog(null)}
                        />
                    )}
                </DialogContent>
            </Dialog>

            {/* View dialog */}
            <Dialog
                open={Boolean(viewUser)}
                onOpenChange={open => {
                    if (!open && !viewLoading) {
                        setViewUser(null);
                    }
                }}
            >
                <DialogContent showCloseButton={!viewLoading}>
                    <DialogHeader>
                        <DialogTitle>User details</DialogTitle>

                        <DialogDescription>
                            Account information
                        </DialogDescription>
                    </DialogHeader>

                    {viewLoading ? (
                        <Skeleton className="h-40 w-full" />
                    ) : viewError ? (
                        <p role="alert" className="text-destructive">
                            {viewError}
                        </p>
                    ) : viewUser && (
                        <dl className="space-y-3 text-sm">
                            <div>
                                <dt className="text-muted-foreground">
                                    Name
                                </dt>
                                <dd>{viewUser.name}</dd>
                            </div>

                            <div>
                                <dt className="text-muted-foreground">
                                    Email
                                </dt>
                                <dd className="break-all">
                                    {viewUser.email}
                                </dd>
                            </div>

                            <div>
                                <dt className="text-muted-foreground">
                                    Phone
                                </dt>
                                <dd>{viewUser.phone || "—"}</dd>
                            </div>

                            <div>
                                <dt className="text-muted-foreground">
                                    Role
                                </dt>
                                <dd>{viewUser.role}</dd>
                            </div>

                            <div>
                                <dt className="text-muted-foreground">
                                    Status
                                </dt>
                                <dd>
                                    {viewUser.isActive ? "Active" : "Inactive"}
                                </dd>
                            </div>

                            <div>
                                <dt className="text-muted-foreground">
                                    Created at
                                </dt>
                                <dd>
                                    {new Date(viewUser.createdAt).toLocaleDateString()}
                                </dd>
                            </div>
                        </dl>
                    )}
                </DialogContent>
            </Dialog>

            {/* Delete dialog */}
            <DeleteUserDialog
                user={userToDelete}
                loading={saving}
                error={actionError}
                onClose={() => setUserToDelete(null)}
                onConfirm={handleDelete}
            />
        </section>
    );
}