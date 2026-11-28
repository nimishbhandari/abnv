import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { ApiError, MEMBER_ROLES, formatDate, type MemberRole } from "@abnv/shared";
import { adminApi } from "../api/admin-api.ts";
import { Button } from "../components/ui/button.tsx";
import { PageHeader } from "../components/ui/page-header.tsx";
import { useSession } from "../state/use-session.ts";
import form from "../components/ui/form.module.css";
import table from "../components/ui/table.module.css";
import styles from "./categories-page.module.css";

const ROLE_HELP: Record<MemberRole, string> = {
  OWNER: "Everything, including the team",
  ADMIN: "Products, offers, settings and orders",
  STAFF: "Orders only",
};

export function TeamPage() {
  const queryClient = useQueryClient();
  const { can, user } = useSession();
  const isOwner = can(["OWNER"]);
  const team = useQuery({ queryKey: ["team"], queryFn: adminApi.team });
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<MemberRole>("ADMIN");
  const [link, setLink] = useState("");
  const refresh = () => void queryClient.invalidateQueries({ queryKey: ["team"] });

  const invite = useMutation({
    mutationFn: () => adminApi.invite(email, role),
    onSuccess: (result) => {
      setLink(result.link);
      setEmail("");
      refresh();
    },
  });
  const revoke = useMutation({ mutationFn: adminApi.revokeInvite, onSuccess: refresh });
  const removeMember = useMutation({ mutationFn: adminApi.removeMember, onSuccess: refresh });

  function submit(event: FormEvent) {
    event.preventDefault();
    setLink("");
    invite.mutate();
  }

  return (
    <>
      <PageHeader title="Team" subtitle="Everyone who can log in to this admin." />
      <div className={styles.layout}>
        <div style={{ display: "grid", gap: 18 }}>
          <div className={table.wrap}>
            <table className={table.table}>
              <thead>
                <tr>
                  <th>Member</th>
                  <th>Role</th>
                  <th>Joined</th>
                  {isOwner && <th />}
                </tr>
              </thead>
              <tbody>
                {team.data?.members.map((member) => (
                  <tr key={member.userId}>
                    <td>
                      <div className={table.strong}>{member.name || member.email}</div>
                      <div className={table.muted}>{member.email}</div>
                    </td>
                    <td>{member.role.toLowerCase()}</td>
                    <td className={table.muted}>{formatDate(member.joinedAt)}</td>
                    {isOwner && (
                      <td className={table.num}>
                        {member.userId !== user?.id && (
                          <Button
                            variant="ghost"
                            small
                            onClick={() =>
                              window.confirm(`Remove ${member.email} from the team?`) &&
                              removeMember.mutate(member.userId)
                            }
                          >
                            Remove
                          </Button>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {team.data && team.data.invites.length > 0 && (
            <div className={table.wrap}>
              <table className={table.table}>
                <thead>
                  <tr>
                    <th>Pending invite</th>
                    <th>Role</th>
                    <th>Expires</th>
                    {isOwner && <th />}
                  </tr>
                </thead>
                <tbody>
                  {team.data.invites.map((item) => (
                    <tr key={item.id}>
                      <td>{item.email}</td>
                      <td>{item.role.toLowerCase()}</td>
                      <td className={table.muted}>{formatDate(item.expiresAt)}</td>
                      {isOwner && (
                        <td className={table.num}>
                          <Button variant="ghost" small onClick={() => revoke.mutate(item.id)}>
                            Revoke
                          </Button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {isOwner ? (
          <form className={form.card} onSubmit={submit}>
            <h2>Invite a teammate</h2>
            <label className={form.field}>
              Email
              <input
                className={form.input}
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </label>
            <div style={{ display: "grid", gap: 8 }}>
              {MEMBER_ROLES.map((item) => (
                <label key={item} className={form.check}>
                  <input
                    type="radio"
                    name="role"
                    checked={role === item}
                    onChange={() => setRole(item)}
                  />
                  <span>
                    <strong>{item.toLowerCase()}</strong>{" "}
                    <span className={form.hint}>— {ROLE_HELP[item]}</span>
                  </span>
                </label>
              ))}
            </div>
            {invite.error && (
              <p className={form.error}>
                {invite.error instanceof ApiError ? invite.error.message : "Invite failed"}
              </p>
            )}
            {link && (
              <div className={form.success}>
                Invite created and emailed. You can also share this link (valid 7 days):
                <input
                  className={form.input}
                  readOnly
                  value={link}
                  onFocus={(event) => event.target.select()}
                  style={{ marginTop: 8 }}
                />
              </div>
            )}
            <Button type="submit" disabled={invite.isPending}>
              {invite.isPending ? "Sending…" : "Send invite"}
            </Button>
          </form>
        ) : (
          <p className={form.cardHint}>Only the owner can invite or remove teammates.</p>
        )}
      </div>
    </>
  );
}
