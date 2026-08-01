import { useState, useEffect } from "react";
import { Menu, Bus, Clock, Ticket, LogOut, MapPin, CheckCircle, X, LayoutGrid, User } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "./AuthContext.jsx";
import { getTrips, bookTicket, getMyTickets, cancelTicket } from "../api/axios.js";

function Dashboard() {
  const [bookingTrip, setBookingTrip] = useState(null); 
const [seatCount, setSeatCount] = useState(1);
const [boardingStop, setBoardingStop] = useState("");
    const { logout, role, user } = useAuth();
    const [tab, setTab] = useState("trips");
    const [trips, setTrips] = useState([]);
    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [bookingId, setBookingId] = useState(null);
    const [cancelingId, setCancelingId] = useState(null);
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const loadTrips = async () => {
        try {
            const data = await getTrips();
            setTrips(data);
        } catch {
            toast.error("Could not load trips");
        }
    };

    const loadTickets = async () => {
        try {
            const data = await getMyTickets();
            setTickets(data);
        } catch {
            toast.error("Could not load your tickets");
        }
    };

    useEffect(() => {
        setLoading(true);
        Promise.all([loadTrips(), loadTickets()]).finally(() => setLoading(false));
    }, []);

   const openBookingModal = (trip) => {
    setBookingTrip(trip);
    setSeatCount(1);
    setBoardingStop("");
};

const confirmBooking = async () => {
    try {
        setBookingId(bookingTrip.id);
        await bookTicket(bookingTrip.id, seatCount, boardingStop || null);
        toast.success(`${seatCount} ticket${seatCount > 1 ? "s" : ""} booked!`);
        await loadTickets();
        setBookingTrip(null);
    } catch (err) {
        toast.error(err.response?.data?.message || "Booking failed");
    } finally {
        setBookingId(null);
    }
};
    const handleCancel = async (ticketId) => {
        try {
            setCancelingId(ticketId);
            await cancelTicket(ticketId);
            toast.success("Ticket canceled");
            setTickets((prev) => prev.filter((t) => t.id !== ticketId));
        } catch (err) {
            toast.error(err.response?.data?.message || "Could not cancel ticket");
        } finally {
            setCancelingId(null);
        }
    };

    const formatDate = (iso) =>
        new Date(iso).toLocaleString(undefined, {
            weekday: "short", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit",
        });

    const navItems = [
        { key: "trips", label: "Available Trips", icon: LayoutGrid },
        { key: "tickets", label: "My Tickets", icon: Ticket },
    ];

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
                    {navItems.map(({ key, label, icon: Icon }) => (
                        <button
                            key={key}
                            onClick={() => { setTab(key); setSidebarOpen(false); }}
                            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                                tab === key ? "bg-teal-50 text-teal-700" : "text-gray-600 hover:bg-gray-50"
                            }`}
                        >
                            <Icon className="w-4 h-4" />
                            {label}
                            {key === "tickets" && tickets.length > 0 && (
                                <span className="ml-auto bg-teal-600 text-white text-xs rounded-full px-2 py-0.5">
                                    {tickets.length}
                                </span>
                            )}
                        </button>
                    ))}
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

          
            <main className="flex-1 px-6 py-6 max-w-3xl">
                <h2 className="text-xl font-bold text-gray-800 mb-6">
                    {tab === "trips" ? "Available Trips" : tab === "tickets" ? "My Tickets" : "Profile"}
                </h2>
                <div className="bg-white rounded-xl border border-gray-200 p-6  mb-4">
                    <div className="flex items-center gap-3 mb-4">

                        {/*//USER INFO*/}


                        <div className="w-12 h-12 rounded-full bg-teal-100 flex items-center justify-center">
                            <User className="w-6 h-6 text-teal-600" />
                        </div>
                        <div>
                            <p className="font-semibold text-gray-800">{user?.name}</p>
                            <p className="text-xs text-gray-500">{user?.email}</p>
                        </div>
                    </div>
                    <span className="inline-block text-xs px-2 py-0.5 rounded-full font-medium bg-teal-50 text-teal-600 capitalize">
                            {role}
                        </span>
                    {user?.created_at && (
                        <span className="text-xs text-gray-400">
                        Member since {new Date(user.created_at).toLocaleDateString(undefined, { month: "long", year: "numeric" })}
                    </span>
                    )}

                    {/*END OF USER*/}


                    <div className="grid grid-cols-2 gap-3 m-2 ">
                        <div className="bg-white rounded-xl border border-gray-200 p-4">
                            <p className="text-2xl font-bold text-gray-800">{tickets.length}</p>
                            <p className="text-xs text-gray-500">Total tickets</p>
                        </div>
                        <div className="bg-white rounded-xl border border-gray-200 p-4">
                            <p className="text-2xl font-bold text-gray-800">
                                {tickets.filter((t) => t.boarding_status === "boarded").length}
                            </p>
                            <p className="text-xs text-gray-500">Trips boarded</p>
                        </div>
                    </div>
                </div>
                {loading ? (
                    <p className="text-gray-400 text-sm">Loading...</p>
                ) : tab === "trips" ? (

                    // AVAILABLE TRIP

                    <div className="space-y-3">
                        {trips.length === 0 && <p className="text-gray-400 text-sm">No trips scheduled yet.</p>}
                        {trips.map((trip) => (
                            <div key={trip.id} className="bg-white rounded-xl border border-gray-200 p-4 flex items-center justify-between">
                                <div>
                                    <p className="font-semibold text-gray-800">{trip.route_name}</p>
                                    <div className="flex items-center gap-4 text-xs text-gray-500 mt-1">
                                        <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {formatDate(trip.departure_time)}</span>
                                        {trip.plate_number && (
                                            <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {trip.plate_number}</span>
                                        )}
                                        <span className="font-semibold text-teal-700">TAG: ₦{Number(trip.fare).toLocaleString()}</span>
                                    </div>
                                    <span className={`inline-block mt-2 text-xs px-2 py-0.5 rounded-full font-medium ${
                                        trip.status === "scheduled" ? "bg-blue-50 text-blue-600" :
                                        trip.status === "in_transit" ? "bg-yellow-50 text-yellow-700" :
                                        trip.status === "completed" ? "bg-gray-100 text-gray-500" :
                                        "bg-red-50 text-red-600"
                                    }`}>
                                        {trip.status}
                                    </span>
                                </div>
                                <button
    onClick={() => openBookingModal(trip)}
    disabled={trip.status !== "scheduled"}
    className="bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold px-4 py-2 rounded-lg disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors shrink-0"
>
    Book
</button>
                            </div>
                        ))}
                    </div>

                    // TICKETS BOOKED

                ) :  (
                    <div className="space-y-3">
                {tickets.length === 0 && <p className="text-gray-400 text-sm">You haven't booked any tickets yet.</p>}
                {tickets.map((ticket) => (
                            <div key={ticket.id} className="bg-white rounded-xl border border-gray-200 p-4">
                                <div className="flex items-center justify-between mb-2">
                                    <p className="font-semibold text-gray-800 flex items-center gap-2">
                                        <Ticket className="w-4 h-4 text-teal-600" /> {ticket.route_name}
                                    </p>
                                    {ticket.boarding_status === "boarded" && (
                                        <span className="flex items-center gap-1 text-xs text-teal-600 font-medium">
                                            <CheckCircle className="w-3.5 h-3.5" /> Boarded
                                        </span>
                                    )}
                                </div>
                                <p className="text-xs text-gray-500 mb-2">Departure Time: {formatDate(ticket.departure_time)}</p>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                                            ticket.payment_status === "paid" ? "bg-teal-50 text-teal-600" : "bg-yellow-50 text-yellow-700"
                                        }`}>
                                            {ticket.payment_status}
                                        </span>
                                        <span className="text-xs text-gray-400 font-mono">{ticket.qr_code.slice(0, 12)}...</span>
                                    </div>
                                    {ticket.boarding_status !== "boarded" && (
                                        <button
                                            onClick={() => handleCancel(ticket.id)}
                                            disabled={cancelingId === ticket.id}
                                            className="flex items-center gap-1 text-xs text-red-500 hover:text-red-700 font-medium disabled:opacity-50"
                                        >
                                            <X className="w-3.5 h-3.5" />
                                            {cancelingId === ticket.id ? "Canceling..." : "Cancel"}
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>

            {/*MODAL FOR BOOKING*/}

            {bookingTrip && (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-xl w-full max-w-sm p-6">
            <h3 className="text-lg font-bold text-gray-800 mb-1">{bookingTrip.route_name}</h3>
            <p className="text-xs text-gray-500 mb-1">Departure Time : {formatDate(bookingTrip.departure_time)}</p>
            <p className="text-sm font-semibold text-teal-700 mb-5">Price: ₦{Number(bookingTrip.fare).toLocaleString()}{seatCount > 1 ? `
             × ${seatCount} = ₦${(Number(bookingTrip.fare) * seatCount).toLocaleString()}` : ""}</p>

            <label className="block text-xs font-semibold uppercase tracking-wide text-gray-500 mb-1">
                Number of seats
            </label>
            <div className="flex items-center gap-3 mb-4">
                <button
                    onClick={() => setSeatCount((n) => Math.max(1, n - 1))}
                    className="w-8 h-8 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50"
                >-</button>
                <span className="w-6 text-center font-semibold">{seatCount}</span>
                <button
                    onClick={() => setSeatCount((n) => n + 1)}
                    className="w-8 h-8 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50"
                >+</button>
            </div>

            {Array.isArray(bookingTrip.stops) && bookingTrip.stops.length > 0 && (
                <>
                    <label className="block text-xs font-semibold uppercase tracking-wide text-gray-500 mb-1">
                        Boarding stop
                    </label>
                    <select
                        value={boardingStop}
                        onChange={(e) => setBoardingStop(e.target.value)}
                        className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm mb-5 outline-none focus:ring-2 focus:ring-teal-500"
                    >
                        <option value="">Route start</option>
                        {bookingTrip.stops.map((stop, i) => (
                            <option key={i} value={stop.name || stop}>{stop.name || stop}</option>
                        ))}
                    </select>
                </>
            )}

            <div className="flex gap-2">
                <button
                    onClick={() => setBookingTrip(null)}
                    className="flex-1 py-2.5 rounded-lg border border-gray-200 text-gray-600 text-sm font-semibold hover:bg-gray-50"
                >
                    Cancel
                </button>
                <button
                    onClick={confirmBooking}
                    disabled={bookingId === bookingTrip.id}
                    className="flex-1 py-2.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold disabled:bg-gray-300"
                >
                    {bookingId === bookingTrip.id ? "Booking..." : "Confirm"}
                </button>
            </div>
        </div>
    </div>
)}
        </div>
    );
}

export default Dashboard;