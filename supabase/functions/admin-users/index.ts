// sndk-admin's account management — everything that needs the service role
// (auth.users, and the profile columns the profiles guard locks for any
// direct session: user_role, custom_permissions, salary, employee_number,
// created_by_admin, is_driver). The admin site no longer ships the service
// key; it calls this with the signed-in staff member's own session, and every
// action checks that caller's role/permission in Postgres first.
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const URL_ = Deno.env.get("SUPABASE_URL")!;
const ANON = Deno.env.get("SUPABASE_ANON_KEY")!;
const admin = createClient(URL_, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { "Content-Type": "application/json", ...CORS } });

const STAFF_ROLES = ["super_admin", "customer_service", "workshop_manager", "accountant", "viewer"];
const str = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : null);

type Caller = { id: string; role: string | null; can: (screens: string[]) => Promise<boolean>; canRead: (screens: string[]) => Promise<boolean> };

async function getCaller(req: Request): Promise<Caller | null> {
  const auth = req.headers.get("Authorization");
  if (!auth) return null;
  const probe = createClient(URL_, ANON, { global: { headers: { Authorization: auth } }, auth: { persistSession: false } });
  const { data: u } = await probe.auth.getUser();
  if (!u?.user) return null;
  const { data: role } = await probe.rpc("admin_role");
  return {
    id: u.user.id,
    role: (role as string) || null,
    can: async (screens) => {
      const { data } = await probe.rpc("admin_can_write_any", { p_screens: screens });
      return data === true;
    },
    canRead: async (screens) => {
      const { data } = await probe.rpc("admin_can_any", { p_screens: screens });
      return data === true;
    },
  };
}

async function roleOf(id: string): Promise<string | null> {
  const { data } = await admin.from("profiles").select("user_role").eq("id", id).maybeSingle();
  return data?.user_role ?? null;
}

const authErr = (e: { message?: string } | null) => e?.message || "error";

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
  try {
    const caller = await getCaller(req);
    if (!caller || !caller.role) return json({ error: "forbidden" }, 403);
    const isSuper = caller.role === "super_admin";
    const canCustomers = await caller.can(["customers", "jobcards", "appointments", "vehicle_registry"]);
    const p = await req.json().catch(() => ({}));
    const action = p.action as string;

    // ── create a login + profile ────────────────────────────────────────
    if (action === "create_user") {
      const kind = p.kind as "staff" | "driver" | "customer";
      if (kind === "customer" ? !canCustomers : !isSuper) return json({ error: "forbidden" }, 403);
      const email = str(p.email), password = String(p.password || "");
      if (!email || password.length < 6) return json({ error: "email and a 6+ character password are required" }, 400);
      const full_name = str(p.full_name), phone_number = str(p.phone_number);
      let profile: Record<string, unknown>;
      if (kind === "staff") {
        if (!STAFF_ROLES.includes(p.user_role)) return json({ error: "bad role" }, 400);
        profile = { full_name, phone_number, email, user_role: p.user_role, employee_number: str(p.employee_number), created_by_admin: true };
      } else if (kind === "driver") {
        profile = { full_name, phone_number, email, user_role: "driver", is_driver: true, created_by_admin: true };
      } else if (kind === "customer") {
        profile = {
          full_name, phone_number, email: str(p.profile_email), zone_number: str(p.zone_number),
          street_number: str(p.street_number), building_number: str(p.building_number),
          user_role: "customer", created_by_admin: true,
        };
      } else return json({ error: "bad kind" }, 400);

      const { data: created, error } = await admin.auth.admin.createUser({
        email, password, email_confirm: true, user_metadata: { full_name, phone_number },
      });
      if (error || !created?.user) return json({ error: authErr(error) }, 400);
      const { error: pErr } = await admin.from("profiles").upsert({ id: created.user.id, ...profile });
      if (pErr) {
        await admin.auth.admin.deleteUser(created.user.id).catch(() => {});
        return json({ error: pErr.message, code: pErr.code }, 400);
      }
      return json({ id: created.user.id });
    }

    // ── delete a login + profile (super admin only, never yourself) ──────
    if (action === "delete_user") {
      if (!isSuper) return json({ error: "forbidden" }, 403);
      const id = str(p.id);
      if (!id || id === caller.id) return json({ error: "bad id" }, 400);
      const { error } = await admin.auth.admin.deleteUser(id);
      if (error && !/not.?found/i.test(error.message)) return json({ error: authErr(error) }, 400);
      const { error: pErr } = await admin.from("profiles").delete().eq("id", id);
      if (pErr) return json({ error: pErr.message }, 400);
      return json({ ok: true });
    }

    // ── staff profile fields the profiles guard locks ────────────────────
    if (action === "update_staff") {
      const id = str(p.id);
      if (!id) return json({ error: "bad id" }, 400);
      const target = await roleOf(id);
      if (!target || target === "customer") return json({ error: "not a staff account" }, 400);
      if (!isSuper) {
        // only super admins manage roles/permissions/flags, or touch a super admin
        if (!(await caller.can(["users"])) || target === "super_admin") return json({ error: "forbidden" }, 403);
      }
      const allowed = isSuper
        ? ["full_name", "phone_number", "employee_number", "nationality", "qatar_id_number", "passport_number", "qatar_address",
           "home_address", "home_phone", "avatar_url", "salary", "user_role", "custom_permissions", "notify_email",
           "is_driver", "notify_visitor_alerts"]
        : ["full_name", "phone_number", "nationality", "qatar_id_number", "passport_number", "qatar_address",
           "home_address", "home_phone", "avatar_url"];
      const patch: Record<string, unknown> = {};
      for (const k of allowed) if (p.patch && k in p.patch) patch[k] = p.patch[k];
      if ("user_role" in patch) {
        if (!STAFF_ROLES.includes(patch.user_role as string) && patch.user_role !== "driver") return json({ error: "bad role" }, 400);
        if (id === caller.id && patch.user_role !== "super_admin") return json({ error: "cannot change your own role" }, 400);
      }
      if (!Object.keys(patch).length) return json({ error: "nothing to update" }, 400);
      const { data, error } = await admin.from("profiles").update(patch).eq("id", id).select().single();
      if (error) return json({ error: error.message, code: error.code }, 400);
      return json({ profile: data });
    }

    // ── customer login: unconfirmed list / confirm / change email / password
    if (action === "list_unconfirmed") {
      if (!(await caller.canRead(["customers"]))) return json({ error: "forbidden" }, 403);
      const map: Record<string, string> = {};
      for (let page = 1; page < 50; page++) {
        const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 1000 });
        if (error) break;
        (data?.users || []).forEach((u) => { if (!u.email_confirmed_at && u.email) map[u.id] = u.email; });
        if ((data?.users || []).length < 1000) break;
      }
      return json({ unconfirmed: map });
    }

    if (action === "update_customer_login") {
      if (!canCustomers) return json({ error: "forbidden" }, 403);
      const id = str(p.id);
      if (!id || (await roleOf(id)) !== "customer") return json({ error: "not a customer account" }, 400);
      const attrs: Record<string, unknown> = {};
      const email = str(p.email);
      if (email) attrs.email = email;
      if (p.email_confirm) attrs.email_confirm = true;
      if (p.password != null) {
        if (String(p.password).length < 8) return json({ error: "Password must be at least 8 characters" }, 400);
        attrs.password = String(p.password);
      }
      if (!Object.keys(attrs).length) return json({ error: "nothing to update" }, 400);
      const { error } = await admin.auth.admin.updateUserById(id, attrs);
      if (error) return json({ error: authErr(error) }, 400);
      if (email && p.sync_profile_email) await admin.from("profiles").update({ email }).eq("id", id);
      return json({ ok: true });
    }

    return json({ error: "unknown action" }, 400);
  } catch (e) {
    return json({ error: String(e) }, 500);
  }
});
