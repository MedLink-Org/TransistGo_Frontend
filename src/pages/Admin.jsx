import { useState, useEffect } from "react";
import { Menu, Bus, LogOut, X, LayoutGrid, User, Route, Car, Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "./AuthContext.jsx";
import {
    getRoutes, createRoute, updateRoute, deleteRoute,
    getVehicles, createVehicle, updateVehicle, deleteVehicle,
    getTrips, createTrip, updateTrip, deleteTrip,
    getUsers,
} from "../api/axios.js";

function AdminDashboard() {
    const { logout, user } = useAuth();
    const [tab, setTab] = useState("routes");
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [loading, setLoading] = useState(true);

    const [routes, setRoutes] = useState([]);
    const [vehicles, setVehicles] = useState([]);
    const [trips, setTrips] = useState([]);
    const [drivers, setDrivers] = useState([]);
    const [users, setUsers] = useState([]);

    const [modal, setModal] = useState(null);
    const [saving, setSaving] = useState(false);

    const loadAll = async () => {
        try {
            const [r, v, t, d, u] = await Promise.all([
                getRoutes(), getVehicles(), getTrips(), getUsers("driver"), getUsers(),
            ]);
            setRoutes(r); setVehicles(v); setTrips(t); setDrivers(d); setUsers(u);
        } catch {
            toast.error("Could not load admin data");
        }
    };

    useEffect(() => {
        setLoading(true);
        loadAll().finally(() => setLoading(false));
    }, []);

    const openModal = (type, mode, data = {}) => setModal({ type, mode, data });
    const closeModal = () => setModal(null);

    const handleDelete = async (type, id) => {
        if (!confirm("Are you sure? This can't be undone.")) return;
        try {
            if (type === "route") { await deleteRoute(id); setRoutes((p) => p.filter((x) => x.id !== id)); }
            if (type === "vehicle") { await deleteVehicle(id); setVehicles((p) => p.filter((x) => x.id !== id)); }
            if (type === "trip") { await deleteTrip(id); setTrips((p) => p.filter((x) => x.id !== id)); }
            toast.success("Deleted");
        } catch (err) {
            toast.error(err.response?.data?.message || "Delete failed");
        }
    };

    const handleSave = async (formData) => {
        const { type, mode, data } = modal;
        try {
            setSaving(true);
            if (type === "route") {
                const payload = { ...formData, stops: formData.stops ? formData.stops.split(",").map((s) => ({ name: s.trim() })) : [] };
                const saved = mode === "create" ? await createRoute(payload) : await updateRoute(data.id, payload);
                setRoutes((p) => mode === "create" ? [saved, ...p] : p.map((x) => x.id === saved.id ? saved : x));
            }
            if (type === "vehicle") {
                const saved = mode === "create" ? await createVehicle(formData) : await updateVehicle(data.id, formData);
                setVehicles((p) => mode === "create" ? [saved, ...p] : p.map((x) => x.id === saved.id ? saved : x));
            }
            if (type === "trip") {
                const saved = mode === "create" ? await createTrip(formData) : await updateTrip(data.id, formData);
                await loadAll(); // trip list needs joined route/vehicle names, easiest to refetch
            }
            toast.success(mode === "create" ? "Created" : "Updated");
            closeModal();
        } catch (err) {
            toast.error(err.response?.data?.message || "Save failed");
        } finally {
            setSaving(false);
        }
    };

    const navItems = [
        { key: "routes", label: "Routes", icon: Route },
        { key: "vehicles", label: "Vehicles", icon: Car },
        { key: "trips", label: "Trips", icon: LayoutGrid },
        { key: "users", label: "Users", icon: User },
    ];

    return (
        <div className="min-h-screen bg-gray-50 flex">
            <div className="md:hidden fixed top-0 left-0 right-0 bg-white border-b border-gray-200 flex items-center justify-between px-4 py-3 z-30">
                <div className="flex items-center gap-2">
                    <div className="bg-teal-600 p-1.5 rounded-lg"><Bus className="w-4 h-4 text-white" /></div>
                    <h1 className="text-base font-bold text-gray-800">Transit<span className="text-teal-600">Go</span></h1>
                </div>
                <button onClick={() => setSidebarOpen(true)} className="text-gray-600"><Menu className="w-6 h-6" /></button>
            </div>

            {sidebarOpen && <div className="md:hidden fixed inset-0 bg-black/40 z-40" onClick={() => setSidebarOpen(false)} />}

            <aside className={`w-64 bg-white border-r border-gray-200 flex flex-col shrink-0 fixed md:static inset-y-0 left-0 z-50
                transform transition-transform duration-200 ease-in-out
                ${sidebarOpen ? "translate-x-0" : "-translate-x-full"} md:translate-x-0`}>
                <div className="flex items-center justify-between px-6 py-5 border-b border-gray-200">
                    <div className="flex items-center gap-2">
                        <div className="bg-teal-600 p-2 rounded-lg"><Bus className="w-5 h-5 text-white" /></div>
                        <h1 className="text-lg font-bold text-gray-800">Transit<span className="text-teal-600">Go</span></h1>
                    </div>
                    <button onClick={() => setSidebarOpen(false)} className="md:hidden text-gray-400"><X className="w-5 h-5" /></button>
                </div>

                <nav className="flex-1 px-3 py-4 space-y-1">
                    {navItems.map(({ key, label, icon: Icon }) => (
                        <button key={key} onClick={() => { setTab(key); setSidebarOpen(false); }}
                                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                                    tab === key ? "bg-teal-50 text-teal-700" : "text-gray-600 hover:bg-gray-50"
                                }`}>
                            <Icon className="w-4 h-4" /> {label}
                        </button>
                    ))}
                </nav>

                <div className="px-3 py-4 border-t border-gray-200 space-y-1">
                    <div className="flex items-center gap-3 px-3 py-2 text-sm text-gray-500">
                        <User className="w-4 h-4" /> <span>{user?.name || "Admin"}</span>
                    </div>
                    <button onClick={logout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-red-50 hover:text-red-600 transition-colors">
                        <LogOut className="w-4 h-4" /> Logout
                    </button>
                </div>
            </aside>

            <main className="flex-1 px-6 py-6 pt-20 md:pt-6">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-gray-800 capitalize">{tab}</h2>
                    {tab !== "users" && (
                        <button
                            onClick={() => openModal(tab.slice(0, -1), "create")}
                            className="flex items-center gap-1.5 bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors"
                        >
                            <Plus className="w-4 h-4" /> Add {tab.slice(0, -1)}
                        </button>
                    )}
                </div>

                {/*ROADS*/}

                {loading ? (
                    <p className="text-gray-400 text-sm">Loading...</p>
                ) : tab === "routes" ? (
                    <div className="space-y-2">
                        {routes.length === 0 && <p className="text-gray-400 text-sm">No routes yet.</p>}
                        {routes.map((r) => (
                            <div key={r.id} className="bg-white rounded-xl border border-gray-200 p-4 flex items-center justify-between">
                                <div>
                                    <p className="font-semibold text-gray-800">{r.name}</p>
                                    <p className="text-xs text-gray-500">{r.origin} → {r.destination} · Price: ₦{Number(r.fare).toLocaleString()}</p>
                                </div>
                                <div className="flex gap-2">
                                    <button onClick={() => openModal("route", "edit", { ...r, stops: (r.stops || []).map((s) => s.name || s).join(", ") })}
                                            className="text-gray-400 hover:text-teal-600"><Pencil className="w-4 h-4" /></button>
                                    <button onClick={() => handleDelete("route", r.id)} className="text-gray-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                                </div>
                            </div>
                        ))}
                    </div>

                    // VEHICLE ASSIGNED


                ) : tab === "vehicles" ? (
                    <div className="space-y-2">
                        {vehicles.length === 0 && <p className="text-gray-400 text-sm">No vehicles yet.</p>}
                        {vehicles.map((v) => (
                            <div key={v.id} className="bg-white rounded-xl border border-gray-200 p-4 flex items-center justify-between">
                                <div>
                                    <p className="font-semibold text-gray-800">{v.plate_number}</p>
                                    <p className="text-xs text-gray-500">Capacity: {v.capacity}</p>
                                </div>
                                <div className="flex gap-2">
                                    <button onClick={() => openModal("vehicle", "edit", v)} className="text-gray-400 hover:text-teal-600"><Pencil className="w-4 h-4" /></button>
                                    <button onClick={() => handleDelete("vehicle", v.id)} className="text-gray-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                                </div>
                            </div>
                        ))}
                    </div>

                    // Trips Created

                ) : tab === "trips" ? (
                    <div className="space-y-2">
                        {trips.length === 0 && <p className="text-gray-400 text-sm">No trips yet.</p>}
                        {trips.map((t) => (
                            <div key={t.id} className="bg-white rounded-xl border border-gray-200 p-4 flex items-center justify-between">
                                <div>
                                    <p className="font-semibold text-gray-800">{t.route_name}</p>
                                    <p className="text-xs text-gray-500">
                                        {new Date(t.departure_time).toLocaleString()} · {t.plate_number || "No vehicle"} · <span className="capitalize">{t.status}</span>
                                    </p>
                                </div>
                                <div className="flex gap-2">
                                    <button onClick={() => openModal("trip", "edit", t)} className="text-gray-400 hover:text-teal-600"><Pencil className="w-4 h-4" /></button>
                                    <button onClick={() => handleDelete("trip", t.id)} className="text-gray-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (

                    // USERS INFO
                    <div className="space-y-4">
                        <div className="grid grid-cols-4 gap-3">
                            <div className="bg-white rounded-xl border border-gray-200 p-4">
                                <p className="text-2xl font-bold text-gray-800">{users.length}</p>
                                <p className="text-xs text-gray-500">Total users</p>
                            </div>
                            <div className="bg-white rounded-xl border border-gray-200 p-4">
                                <p className="text-2xl font-bold text-gray-800">{users.filter((u) => u.role === "passenger").length}</p>
                                <p className="text-xs text-gray-500">Passengers</p>
                            </div>
                            <div className="bg-white rounded-xl border border-gray-200 p-4">
                                <p className="text-2xl font-bold text-gray-800">{users.filter((u) => u.role === "driver").length}</p>
                                <p className="text-xs text-gray-500">Drivers</p>
                            </div>
                            <div className="bg-white rounded-xl border border-gray-200 p-4">
                                <p className="text-2xl font-bold text-gray-800">{users.filter((u) => u.role === "admin").length}</p>
                                <p className="text-xs text-gray-500">Admins</p>
                            </div>
                        </div>

                        <div className="space-y-2">
                            {users.map((u) => (
                                <div key={u.id} className="bg-white rounded-xl border border-gray-200 p-4 flex items-center justify-between">
                                    <div>
                                        <p className="font-semibold text-gray-800">{u.name}</p>
                                        <p className="text-xs text-gray-500">{u.email}</p>
                                    </div>
                                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${
                                        u.role === "admin" ? "bg-purple-50 text-purple-600" :
                                            u.role === "driver" ? "bg-blue-50 text-blue-600" :
                                                "bg-teal-50 text-teal-600"
                                    }`}>
                                        {u.role}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </main>

            {modal && (
                <FormModal
                    modal={modal}
                    routes={routes}
                    vehicles={vehicles}
                    drivers={drivers}
                    saving={saving}
                    onClose={closeModal}
                    onSave={handleSave}
                />
            )}


        </div>
    );
}


//FORM DATA FOR ROADS

function FormModal({ modal, routes, vehicles, drivers, saving, onClose, onSave }) {
    const { type, mode, data } = modal;
    const [form, setForm] = useState(() => {
        if (type === "route") return { name: data.name || "", origin: data.origin || "", destination: data.destination || "", fare: data.fare || "", stops: data.stops || "" };
        if (type === "vehicle") return { plate_number: data.plate_number || "", capacity: data.capacity || "" };
        return { route_id: data.route_id || "", driver_id: data.driver_id || "", vehicle_id: data.vehicle_id || "", departure_time: data.departure_time ? data.departure_time.slice(0, 16) : "", status: data.status || "scheduled" };
    });

    const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

    return (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl w-full max-w-sm p-6">
                <h3 className="text-lg font-bold text-gray-800 mb-4 capitalize">{mode} {type}</h3>

                {type === "route" && (
                    <div className="space-y-3">
                       <p className="font-semibold text-gray-500">Name</p>
                        <input placeholder="Name" value={form.name} onChange={(e) => set("name", e.target.value)}
                               className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm" />
                        <p className="font-semibold text-gray-500">Origin</p>
                        <input placeholder="Origin" value={form.origin} onChange={(e) =>
                            set("origin", e.target.value)} className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm" />
                        <p className="font-semibold text-gray-500">Destination</p>
                        <input placeholder="Destination" value={form.destination} onChange={(e) =>
                            set("destination", e.target.value)} className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm" />
                        <p className="font-semibold text-gray-500">Fare</p>
                        <input type="number" placeholder="Fare" value={form.fare} onChange={(e) =>
                            set("fare", e.target.value)} className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm" />
                        <p className="font-semibold text-gray-500">Stops</p>
                        <input placeholder="Stops (comma separated)" value={form.stops} onChange={(e) => set("stops", e.target.value)} className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm" />
                    </div>
                )}

                {type === "vehicle" && (
                    <div className="space-y-3">
                        <p className="font-semibold text-gray-500">Plate Number</p>
                        <input placeholder="Plate Number" value={form.plate_number} onChange={(e) =>
                            set("plate_number", e.target.value)} className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm" />
                        <p className="font-semibold text-gray-500">Capacity</p>
                        <input type="number" placeholder="Capacity" value={form.capacity} onChange={(e) => set("capacity", e.target.value)} className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm" />
                    </div>
                )}

                {/*MODAL FOR TRIPS*/}

                {type === "trip" && (
                    <div className="space-y-3">
                        <p className=" text-gray-500">Route</p>
                        <select value={form.route_id} onChange={(e) => set("route_id", e.target.value)} className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm">
                            <option value="">Select route</option>
                            {routes.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
                        </select>
                        <p className=" text-gray-500">Assigned Vehicle</p>
                        <select value={form.vehicle_id} onChange={(e) => set("vehicle_id", e.target.value)} className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm">
                            <option value="">No vehicle</option>
                            {vehicles.map((v) => <option key={v.id} value={v.id}>{v.plate_number}</option>)}
                        </select>
                        <p className=" text-gray-500">Assigned Driver</p>
                        <select value={form.driver_id} onChange={(e) => set("driver_id", e.target.value)} className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm">
                            <option value="">No driver</option>
                            {drivers.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                        </select>
                        <p className=" text-gray-500">Departure Time</p>
                        <input type="datetime-local" value={form.departure_time} onChange={(e) => set("departure_time", e.target.value)} className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm" />
                        <p className=" text-gray-500">Status</p>
                        {mode === "edit" && (
                            <select value={form.status} onChange={(e) => set("status", e.target.value)} className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm">

                                <option value="scheduled">Scheduled</option>
                                <option value="in_transit">In Transit</option>
                                <option value="completed">Completed</option>
                                <option value="cancelled">Cancelled</option>
                            </select>
                        )}
                    </div>
                )}

                <div className="flex gap-2 mt-5">
                    <button onClick={onClose} className="flex-1 py-2.5 rounded-lg border border-gray-200 text-gray-600 text-sm font-semibold hover:bg-gray-50">Cancel</button>
                    <button onClick={() => onSave(form)} disabled={saving} className="flex-1 py-2.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold disabled:bg-gray-300">
                        {saving ? "Saving..." : "Save"}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default AdminDashboard;