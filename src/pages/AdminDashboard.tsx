import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";
import type { Tables } from "@/integrations/supabase/types";

type UserProfile = Tables<"profiles">;

const AdminDashboard = () => {
  const { profile } = useAuth();
  const navigate = useNavigate();

  const [users, setUsers] = useState<UserProfile[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [activeAlerts, setActiveAlerts] = useState<any[]>([]);
  const [resolvedAlerts, setResolvedAlerts] = useState<any[]>([]);

  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);

  /* ---------------- 🔐 ROLE PROTECTION ---------------- */

  useEffect(() => {
    const checkAdmin = async () => {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        navigate("/auth");
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();

      if (profile?.role !== "admin") {
        navigate("/auth");
        return;
      }

      setAuthorized(true);

      fetchUsers();
      fetchAlerts();

      const channel = supabase
        .channel("alerts-realtime")
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "alerts",
          },
          () => {
            fetchAlerts();
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    };

    checkAdmin();
  }, []);

  /* ---------------- 🔴 LOGOUT ---------------- */

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/auth");
  };

  /* ---------------- FETCH USERS ---------------- */

  const fetchUsers = async () => {
    setLoading(true);

    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching users:", error);
    } else {
      setUsers(data || []);
    }

    setLoading(false);
  };

  /* ---------------- FETCH ALERTS ---------------- */

  const fetchAlerts = async () => {
    const { data, error } = await supabase
      .from("alerts")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching alerts:", error);
      return;
    }

    const active = data?.filter((a) => a.status === "ACTIVE") || [];
    const resolved = data?.filter((a) => a.status === "RESOLVED") || [];

    setAlerts(data || []);
    setActiveAlerts(active);
    setResolvedAlerts(resolved);
  };

  /* ---------------- APPROVE / REJECT ---------------- */

  const updateStatus = async (userId: string, status: string) => {
    const { error } = await supabase
      .from("profiles")
      .update({ status })
      .eq("id", userId);

    if (error) {
      console.error("Error updating status:", error);
      return;
    }

    fetchUsers();
  };

  /* ---------------- PROMOTE / DEMOTE ---------------- */

  const updateRole = async (userId: string, role: string) => {
    const { error } = await supabase
      .from("profiles")
      .update({ role })
      .eq("id", userId);

    if (error) {
      console.error("Error updating role:", error);
      return;
    }

    fetchUsers();
  };

  /* ---------------- RESOLVE ALERT ---------------- */

  const resolveAlert = async (alertId: string) => {
    const { error } = await supabase
      .from("alerts")
      .update({ status: "RESOLVED" })
      .eq("id", alertId);

    if (error) {
      console.error("Error resolving alert:", error);
      return;
    }

    fetchAlerts();
  };

  /* ---------------- FILTER USERS ---------------- */

  const pendingUsers = users.filter((u) => u.status === "pending");
  const approvedUsers = users.filter((u) => u.status === "approved");
  const rejectedUsers = users.filter((u) => u.status === "rejected");

  /* ---------------- USER CARD ---------------- */

  const renderUserCard = (user: UserProfile) => (
    <div
      key={user.id}
      className="border rounded-lg p-4 flex justify-between items-center bg-white shadow"
    >
      <div>
        <p><strong>Name:</strong> {user.name ?? "N/A"}</p>
        <p><strong>Phone:</strong> {user.phone ?? "N/A"}</p>
        <p><strong>Role:</strong> {user.role}</p>
        <p><strong>Status:</strong> {user.status}</p>
      </div>

      <div className="flex gap-2 flex-wrap">
        {user.status === "pending" && (
          <>
            <button
              onClick={() => updateStatus(user.id, "approved")}
              className="bg-green-600 text-white px-3 py-1 rounded"
            >
              Approve
            </button>

            <button
              onClick={() => updateStatus(user.id, "rejected")}
              className="bg-red-600 text-white px-3 py-1 rounded"
            >
              Reject
            </button>
          </>
        )}

        {user.status === "approved" && user.role === "user" && (
          <button
            onClick={() => updateRole(user.id, "admin")}
            className="bg-blue-600 text-white px-3 py-1 rounded"
          >
            Make Admin
          </button>
        )}

        {user.role === "admin" && user.id !== profile?.id && (
          <button
            onClick={() => updateRole(user.id, "user")}
            className="bg-yellow-600 text-white px-3 py-1 rounded"
          >
            Remove Admin
          </button>
        )}
      </div>
    </div>
  );

  /* ---------------- 🚫 PREVENT FLICKER ---------------- */

  if (!authorized) {
    return <div className="p-6">Checking access...</div>;
  }

  /* ---------------- UI ---------------- */

  return (
    <div className="p-6 space-y-10">

      {/* 🔥 HEADER WITH LOGOUT */}
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-blue-600">
          Admin Control Panel
        </h1>

        <button
          onClick={handleLogout}
          className="flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>

      {/* ALERT COUNTS */}
      <div className="flex gap-6">
        <div className="bg-red-100 p-4 rounded shadow">
          <p className="text-red-600 font-bold">🚨 Active Alerts</p>
          <p className="text-2xl font-bold">{activeAlerts.length}</p>
        </div>

        <div className="bg-green-100 p-4 rounded shadow">
          <p className="text-green-600 font-bold">✅ Resolved Alerts</p>
          <p className="text-2xl font-bold">{resolvedAlerts.length}</p>
        </div>

        <div className="bg-blue-100 p-4 rounded shadow">
          <p className="text-blue-600 font-bold">📊 Total Incidents</p>
          <p className="text-2xl font-bold">{alerts.length}</p>
        </div>
      </div>

      {/* USERS */}
      {loading ? (
        <p>Loading users...</p>
      ) : (
        <>
          <section>
            <h2 className="text-lg font-semibold mb-3 text-orange-600">
              Pending Users
            </h2>
            <div className="space-y-3">
              {pendingUsers.map(renderUserCard)}
            </div>
          </section>

          <section>
            <h2 className="text-lg font-semibold mb-3 text-green-600">
              Approved Users
            </h2>
            <div className="space-y-3">
              {approvedUsers.map(renderUserCard)}
            </div>
          </section>

          <section>
            <h2 className="text-lg font-semibold mb-3 text-red-600">
              Rejected Users
            </h2>
            <div className="space-y-3">
              {rejectedUsers.map(renderUserCard)}
            </div>
          </section>
        </>
      )}

      {/* ACTIVE ALERTS */}
      <section>
        <h2 className="text-2xl font-bold text-red-600">
          🚨 Active Emergency Alerts
        </h2>

        {activeAlerts.length === 0 ? (
          <p>No active emergencies.</p>
        ) : (
          <div className="space-y-3">
            {activeAlerts.map((alert) => (
              <div
                key={alert.id}
                className="border rounded-lg p-4 flex justify-between items-center bg-red-50 shadow"
              >
                <div>
                  <p><strong>Doctor:</strong> {alert.doctor_name ?? "Unknown"}</p>
                  <p><strong>Location:</strong> {alert.latitude}, {alert.longitude}</p>
                  <p><strong>Time:</strong> {alert.created_at ? new Date(alert.created_at).toLocaleString() : "Unknown"}</p>
                  <p className="text-red-600 font-bold">ACTIVE</p>
                </div>

                <div className="flex gap-2">
                  <a
                    href={`https://www.google.com/maps?q=${alert.latitude},${alert.longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-blue-600 text-white px-3 py-1 rounded"
                  >
                    View Map
                  </a>

                  <button
                    onClick={() => resolveAlert(alert.id)}
                    className="bg-green-600 text-white px-3 py-1 rounded"
                  >
                    Mark Resolved
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* HISTORY */}
      <section>
        <h2 className="text-xl font-bold text-gray-700">
          📜 Incident History
        </h2>

        {resolvedAlerts.length === 0 ? (
          <p>No resolved incidents.</p>
        ) : (
          <div className="space-y-3 mt-3">
            {resolvedAlerts.map((alert) => (
              <div
                key={alert.id}
                className="border rounded p-4 bg-gray-50 shadow"
              >
                <p><strong>Doctor:</strong> {alert.doctor_name ?? "Unknown"}</p>
                <p><strong>Location:</strong> {alert.latitude}, {alert.longitude}</p>
                <p><strong>Time:</strong> {alert.created_at ? new Date(alert.created_at).toLocaleString() : "Unknown"}</p>
                <p className="text-green-600 font-bold">RESOLVED</p>
              </div>
            ))}
          </div>
        )}
      </section>

    </div>
  );
};

export default AdminDashboard;