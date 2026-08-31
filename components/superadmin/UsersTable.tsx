"use client";

import { useTransition } from "react";
import { setUserRole, setUserSuspended, deleteUser } from "@/lib/actions/admin-users";

export type AdminUserRow = {
  id: string;
  username: string;
  email: string;
  role: string;
  suspended: boolean;
  theme: string;
  createdAt: Date | null;
};

export default function UsersTable({
  currentAdminId,
  users,
}: {
  currentAdminId: string;
  users: AdminUserRow[];
}) {
  const [pending, startTransition] = useTransition();

  return (
    <div className="overflow-x-auto rounded-lg border border-[var(--border)]">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-[var(--border)] bg-[var(--surface)] text-left text-[var(--muted)]">
            <th className="px-3 py-2 font-medium">Username</th>
            <th className="px-3 py-2 font-medium">Email</th>
            <th className="px-3 py-2 font-medium">Role</th>
            <th className="px-3 py-2 font-medium">Status</th>
            <th className="px-3 py-2" />
          </tr>
        </thead>
        <tbody>
          {users.map((u) => {
            const isSelf = u.id === currentAdminId;
            return (
              <tr key={u.id} className="border-b border-[var(--border)] last:border-0">
                <td className="px-3 py-2 font-medium">
                  {u.username} {isSelf && <span className="text-xs text-[var(--muted)]">(kamu)</span>}
                </td>
                <td className="px-3 py-2 text-[var(--muted)]">{u.email}</td>
                <td className="px-3 py-2">
                  <select
                    defaultValue={u.role}
                    disabled={pending || isSelf}
                    onChange={(e) =>
                      startTransition(() => {
                        setUserRole(u.id, e.target.value as "organizer" | "admin");
                      })
                    }
                    className="rounded border border-[var(--border)] bg-[var(--surface)] px-2 py-1 text-xs disabled:opacity-50"
                  >
                    <option value="organizer">organizer</option>
                    <option value="admin">admin</option>
                  </select>
                </td>
                <td className="px-3 py-2">
                  {u.suspended ? (
                    <span className="text-xs text-red-400">Suspended</span>
                  ) : (
                    <span className="text-xs text-green-400">Active</span>
                  )}
                </td>
                <td className="px-3 py-2">
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      disabled={pending || isSelf}
                      onClick={() =>
                        startTransition(() => {
                          setUserSuspended(u.id, !u.suspended);
                        })
                      }
                      className="rounded border border-[var(--border)] px-2 py-1 text-xs hover:border-[var(--accent)] disabled:opacity-50"
                    >
                      {u.suspended ? "Aktifkan" : "Suspend"}
                    </button>
                    <button
                      type="button"
                      disabled={pending || isSelf}
                      onClick={() => {
                        if (confirm(`Hapus akun "${u.username}"? Semua tournament miliknya ikut terhapus.`)) {
                          startTransition(() => {
                            deleteUser(u.id);
                          });
                        }
                      }}
                      className="rounded border border-[var(--border)] px-2 py-1 text-xs text-red-400 hover:border-red-400 disabled:opacity-50"
                    >
                      Hapus
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
