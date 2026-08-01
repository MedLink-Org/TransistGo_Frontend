import { useState, useEffect } from "react";
import { Menu, Bus, Clock, LogOut, MapPin, CheckCircle, X, LayoutGrid, User, Users, PlayCircle, StopCircle } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "./AuthContext.jsx";
import { getMyTrips, updateTripStatus, getTripPassengers } from "../api/axios.js";

function DriverDashboard() {
    const { logout, role, user } = useAuth();
    const [trips, setTrips] = useState([]);
    const [loading, setLoading] = useState(true);
    const [updatingId, setUpdatingId] = useState(null);
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const [selectedTrip, setSelectedTrip] = useState(null);
    const [passengers, setPassengers] = useState([]);
    const [passengersLoading, setPassengersLoading] = useState(false);

    const loadTrips = async () => {
        try {
            const data = await getMyTrips();
            setTrips(data);
        } catch {
            toast.error("Could not load your assigned trips");
        }
    };

    useEffect(() => {
        setLoading(true);
        loadTrips().finally(() => setLoading(false));
    }, []);

    const handleStatusUpdate = async (tripId, newStatus) => {
        try {
            setUpdatingId(tripId);
            await updateTripStatus(tripId, newStatus);
            toast.success(
                newStatus === "in_transit" ? "Trip started" : "Trip marked complete"
            );
            setTrips((prev) =>
                prev.map((t) => (t.id === tripId ? { ...t, status: newStatus } : t))
            );
            if (selectedTrip?.id === tripId) {
                setSelectedTrip((prev) => ({ ...prev, status: newStatus }));
            }
        } catch (err) {
            toast.error(err.response?.data?.message || "Could not update trip status");
        } finally {
            setUpdatingId(null);
        }
    };

    const openPassengerList = async (trip) => {
        setSelectedTrip(trip);
        setPassengersLoading(true);
        try {
            const data = await getTripPassengers(trip.id);
            setPassengers(data);
        } catch {
            toast.error("Could not load passenger list");
            setPassengers([]);
        } finally {
            setPassengersLoading(false);
        }
    };

    const closePassengerList = () => {
        setSelectedTrip(null);
        setPassengers([]);
    };

    const formatDate = (iso) =>
        new Date(iso).toLocaleString(undefined, {
            weekday: "short", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit",
        });

    const statusBadge = (status) => (
        <span className={`inline-block text-xs px-2 py-0.5 rounded-full font-medium ${
            status === "scheduled" ? "bg-blue-50 text-blue-600" :
            status === "in_transit" ? "bg-yellow-50 text-yellow-700" :
            status === "completed" ? "bg-gray-100 text-gray-500" :
            "bg-red-50 text-red-600"
        }`}>
            {status}
        </span>
    );

    return (
        <div className="min-h-screen bg-gray-50 flex">

            <div className="md:hidden fixed top-0 left-0 right-0 bg-white border-b border-gray-200 flex items-center justify-between px-4 py-3 z-30">
                <div className="flex items-center gap-2">
                    <div className="bg-teal-600 p-1.5 rounded-lg">
                        <Bus className="w-4 h-4 text-white" />
                    </div>
                    <h1 className="text-base font-bold text-gray-800">Transit<span className="text-teal-600">Go</span></h1>
                </div>
                <button onClick={() => setSidebarOpen(true)} className="text-gray-600">
                    <Menu className="w-6 h-6" />
                </button>
            </div>

            {sidebarOpen && (
                <div
                    className="md:hidden fixed inset-0 bg-black/40 z-40"
                    onClick={() => setSidebarOpen(false)}
                />
            )}


            <aside
                className={`w-64 bg-white border-r border-gray-200 flex flex-col shrink-0 fixed md:static inset-y-0 left-0 z-50
                transform transition-transform duration-200 ease-in-out
                ${sidebarOpen ? "translate-x-0" : "-translate-x-full"} md:translate-x-0`}
            >
                <div className="flex items-center justify-between px-6 py-5 border-b border-gray-200">
                    <div className="flex items-center gap-2">
                        <div className="bg-teal-600 p-2 rounded-lg">
                            <Bus className="w-5 h-5 text-white" />
                        </div>
                        <h1 className="text-lg font-bold text-gray-800">Transit<span className="text-teal-600">Go</span></h1>
                    </div>
                    <button onClick={() => setSidebarOpen(false)} className="md:hidden text-gray-400">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <nav className="flex-1 px-3 py-4 space-y-1">
                    <div className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium bg-teal-50 text-teal-700">
                        <LayoutGrid className="w-4 h-4" />
                        My Trips
                        {trips.length > 0 && (
                            <span className="ml-auto bg-teal-600 text-white text-xs rounded-full px-2 py-0.5">
                                {trips.length}
                            </span>
                        )}
                    </div>
                </nav>

                <div className="px-3 py-4 border-t border-gray-200 space-y-1">
                    <div className="flex items-center gap-3 px-3 py-2 text-sm text-gray-500">
                        <User className="w-4 h-4" />
                        <span className="capitalize">{role}</span>
                    </div>
                    <button
                        onClick={logout}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-red-50 hover:text-red-600 transition-colors"
                    >
                        <LogOut className="w-4 h-4" /> Logout
                    </button>
                </div>
            </aside>


            <main className="flex-1 px-6 py-6 pt-20 md:pt-6 max-w-4xl">
                <h2 className="text-xl font-bold text-gray-800 mb-6">My Assigned Trips</h2>
                <div className="bg-white rounded-xl border border-gray-200 p-6 max-w-sm mb-4">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-12 h-12 rounded-full bg-teal-100 flex items-center justify-center">
                            <User className="w-6 h-6 text-teal-600" />
                        </div>
                        <div>
                            <p className="font-semibold text-gray-800">{user?.name}</p>
                            <p className="text-xs text-gray-500">{user?.email}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
        <span className="inline-block text-xs px-2 py-0.5 rounded-full font-medium bg-teal-50 text-teal-600 capitalize">
            {role}
        </span>
                        {user?.created_at && (
                            <span className="text-xs text-gray-400">
                Member since {new Date(user.created_at).toLocaleDateString(undefined, { month: "long", year: "numeric" })}
            </span>
                        )}
                    </div>
                </div>
                <div className="grid grid-cols-3 gap-3 mb-4">
                    <div className="bg-white rounded-xl border border-gray-200 p-4">

                        {/*USER INFORMATION*/}

                        <p className="text-2xl font-bold text-gray-800">{trips.length}</p>
                        <p className="text-xs text-gray-500">Total trips</p>
                    </div>
                    <div className="bg-white rounded-xl border border-gray-200 p-4">
                        <p className="text-2xl font-bold text-gray-800">
                            {trips.filter((t) => t.status === "completed").length}
                        </p>
                        <p className="text-xs text-gray-500">Completed</p>
                    </div>
                    <div className="bg-white rounded-xl border border-gray-200 p-4">
                        <p className="text-2xl font-bold text-gray-800">
                            {trips.filter((t) => t.status === "in_transit").length}
                        </p>
                        <p className="text-xs text-gray-500">In transit</p>
                    </div>
                </div>
                {loading ? (
                    <p className="text-gray-400 text-sm">Loading...</p>



                    // TRIPS MAPPING
                ) : (
                    <div className="space-y-3">
                        {trips.length === 0 && <p className="text-gray-400 text-sm">No trips assigned yet.</p>}
                        {trips.map((trip) => (
                            <div key={trip.id} className="bg-white rounded-xl border border-gray-200 p-4">
                                <div className="flex items-start justify-between">
                                    <div>
                                        <p className="font-semibold text-gray-800">{trip.route_name}</p>
                                        <div className="flex items-center gap-4 text-xs text-gray-500 mt-1">
                                            <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />Departure Time: {formatDate(trip.departure_time)}</span>
                                            {trip.plate_number && (
                                                <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {trip.plate_number}</span>
                                            )}
                                        </div>
                                        <div className="mt-2">{statusBadge(trip.status)}</div>
                                    </div>

                                    <div className="flex flex-col items-end gap-2 shrink-0">
                                        {trip.status === "scheduled" && (
                                            <button
                                                onClick={() => handleStatusUpdate(trip.id, "in_transit")}
                                                disabled={updatingId === trip.id}
                                                className="flex items-center gap-1.5 bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold px-4 py-2 rounded-lg disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                                            >
                                                <PlayCircle className="w-4 h-4" />
                                                {updatingId === trip.id ? "Starting..." : "Start Trip"}
                                            </button>
                                        )}
                                        {trip.status === "in_transit" && (
                                            <button
                                                onClick={() => handleStatusUpdate(trip.id, "completed")}
                                                disabled={updatingId === trip.id}
                                                className="flex items-center gap-1.5 bg-gray-700 hover:bg-gray-800 text-white text-sm font-semibold px-4 py-2 rounded-lg disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                                            >
                                                <StopCircle className="w-4 h-4" />
                                                {updatingId === trip.id ? "Completing..." : "Complete Trip"}
                                            </button>
                                        )}
                                        <button
                                            onClick={() => openPassengerList(trip)}
                                            className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-teal-600 font-medium"
                                        >
                                            <Users className="w-3.5 h-3.5" /> View Passengers
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>

            {/* Passenger list modal */}
            {selectedTrip && (
                <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center px-4">
                    <div className="bg-white rounded-xl w-full max-w-md max-h-[80vh] flex flex-col">
                        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200">
                            <div>
                                <p className="font-semibold text-gray-800">{selectedTrip.route_name}</p>
                                <p className="text-xs text-gray-500">{formatDate(selectedTrip.departure_time)}</p>
                            </div>
                            <button onClick={closePassengerList} className="text-gray-400 hover:text-gray-600">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-2">
                            {passengersLoading ? (
                                <p className="text-gray-400 text-sm">Loading passengers...</p>
                            ) : passengers.length === 0 ? (
                                <p className="text-gray-400 text-sm">No passengers booked yet.</p>
                            ) : (
                                passengers.map((p) => (
                                    <div key={p.id} className="flex items-center justify-between border border-gray-100 rounded-lg px-3 py-2">
                                        <div>
                                            <p className="text-sm font-medium text-gray-800">{p.passenger_name || p.email}</p>
                                            <p className="text-xs text-gray-400 font-mono">{p.qr_code?.slice(0, 12) ?? "N/A"}...</p>
                                        </div>
                                        {p.boarding_status === "boarded" ? (
                                            <span className="flex items-center gap-1 text-xs text-teal-600 font-medium">
                                                <CheckCircle className="w-3.5 h-3.5" /> Boarded
                                            </span>
                                        ) : (
                                            <span className="text-xs text-gray-400">Not boarded</span>
                                        )}
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default DriverDashboard;