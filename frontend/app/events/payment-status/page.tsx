"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, useState, useRef } from "react";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import { 
  Ticket, 
  Printer, 
  Calendar, 
  MapPin, 
  Mic2, 
  Music, 
  CheckCircle2, 
  XCircle, 
  AlertCircle,
  ChevronLeft
} from "lucide-react";

interface TicketData {
  eventId: string;
  quantity: number;
  ticketPrice: number;
  totalAmount: number;
  eventTitle: string;
  eventDate: string;
  venue: string;
  city: string;
  posterUrl: string | null;
  genre: string | null;
  artistName: string | null;
  organizerName: string | null;
}

type UpcomingEventResponse = {
  success: boolean;
  event?: {
    id: string;
    event_title: string;
    event_date: string;
    venue: string;
    city: string;
    poster_url: string | null;
    ticket_price: number | string | null;
    genre: string | null;
    artist_name: string | null;
    organizer?: { organizer_name?: string | null } | null;
    artist?: { stage_name?: string | null } | null;
  };
  error?: string;
};

const toNumber = (value: unknown, fallback = 0) => {
  const n = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
  return Number.isFinite(n) ? n : fallback;
};

export default function PaymentStatusPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [ticketData, setTicketData] = useState<TicketData | null>(null);
  const [status, setStatus] = useState<"success" | "error" | "cancel" | null>(null);
  const [loading, setLoading] = useState(false);

  const ticketRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const rawStatus = searchParams.get("status");
    const normalizedStatus =
      rawStatus === "success" ? "success" : 
      rawStatus === "cancel" ? "cancel" : 
      (rawStatus === "fail" || rawStatus === "error") ? "error" : null;
    setStatus(normalizedStatus);

    const eventId = searchParams.get("eventId") || "";
    const quantity = parseInt(searchParams.get("quantity") || "1", 10) || 1;
    const amountFromUrl = toNumber(searchParams.get("amount"), NaN);

    if (!eventId || !normalizedStatus) return;

    const load = async () => {
      try {
        setLoading(true);
        const res = await fetch(`http://localhost:8000/dashboard/events/${eventId}`);
        const json = (await res.json()) as UpcomingEventResponse;

        if (!res.ok || !json.success || !json.event) {
          setTicketData(null);
          return;
        }

        const ticketPrice = toNumber(json.event.ticket_price, 0);
        const totalAmount = Number.isFinite(amountFromUrl) ? amountFromUrl : ticketPrice * quantity;

        setTicketData({
          eventId,
          quantity,
          ticketPrice,
          totalAmount,
          eventTitle: json.event.event_title,
          eventDate: json.event.event_date,
          venue: json.event.venue,
          city: json.event.city,
          posterUrl: json.event.poster_url,
          genre: json.event.genre,
          artistName: json.event.artist_name || json.event.artist?.stage_name || null,
          organizerName: json.event.organizer?.organizer_name || null,
        });
      } catch {
        setTicketData(null);
      } finally {
        setLoading(false);
      }
    };

    void load();
  }, [searchParams]);

  const downloadPDF = () => {
    if (!ticketRef.current) return;
    const printContents = ticketRef.current.innerHTML;
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <title>Ticket - ${ticketData?.eventTitle || 'Event Ticket'}</title>
            <style>
              body { font-family: 'Arial', sans-serif; background: white; padding: 40px; display: flex; justify-content: center; }
              .ticket-container { max-width: 600px; width: 100%; }
              .ticket { background: #fff; border: 2px solid #ff6600; border-radius: 20px; padding: 30px; position: relative; box-shadow: 0 10px 30px rgba(0,0,0,0.1); }
              .logo-section { text-align: center; margin-bottom: 20px; border-bottom: 2px dashed #ddd; padding-bottom: 20px; }
              .brand-name { font-size: 22px; font-weight: bold; color: #ff6600; margin-top: 10px; letter-spacing: 2px; }
              .brand-tagline { font-size: 12px; color: #666; }
              .event-title { font-size: 26px; font-weight: bold; text-align: center; margin: 20px 0; color: #333; }
              .ticket-details { background: #f9f9f9; border-radius: 12px; padding: 20px; margin: 20px 0; }
              .detail-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #eee; }
              .detail-row:last-child { border-bottom: none; }
              .detail-label { font-weight: bold; color: #666; }
              .total-amount { background: #ff6600; color: white; padding: 15px; border-radius: 10px; text-align: center; margin: 20px 0; font-size: 22px; font-weight: bold; }
              .barcode { text-align: center; margin: 20px 0; font-size: 24px; letter-spacing: 4px; color: #333; }
              .footer { text-align: center; margin-top: 20px; font-size: 12px; color: #999; border-top: 2px dashed #ddd; padding-top: 20px; }
              @media print { .no-print { display: none; } body { padding: 0; } .ticket { box-shadow: none; border: 1px solid #ff6600; } }
            </style>
          </head>
          <body>
            <div class="ticket-container">
              ${printContents}
              <div class="no-print" style="text-align: center; margin-top: 30px;">
                <button onclick="window.print();" style="padding: 12px 24px; background: #ff6600; color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: bold;">Click to Print / Save as PDF</button>
              </div>
            </div>
          </body>
        </html>
      `);
      printWindow.document.close();
    }
  };

  const renderMessage = () => {
    switch (status) {
      case "success":
        return (
          <div className="w-full max-w-2xl animate-in fade-in zoom-in duration-500">
            <div className="text-center mb-10">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-500/20 mb-4">
                <CheckCircle2 className="w-12 h-12 text-green-500" />
              </div>
              <h1 className="text-4xl font-extrabold tracking-tight text-white mb-2">Payment Successful!</h1>
              <p className="text-gray-400">Your spot is secured. Pack your bags for the music!</p>
            </div>

            {loading ? (
              <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div></div>
            ) : ticketData ? (
              <div className="space-y-6">
                {/* MODERN WEB CARD */}
                <div className="relative overflow-hidden bg-neutral-900 border border-neutral-800 rounded-3xl shadow-2xl">
                  <div className="absolute top-1/2 -left-3 w-6 h-6 bg-black rounded-full -translate-y-1/2 border-r border-neutral-800"></div>
                  <div className="absolute top-1/2 -right-3 w-6 h-6 bg-black rounded-full -translate-y-1/2 border-l border-neutral-800"></div>

                  <div className="flex flex-col md:flex-row">
                    <div className="w-full md:w-1/3 h-56 md:h-auto relative">
                      <img src={ticketData.posterUrl || "https://res.cloudinary.com/djs3txboe/image/upload/v1763273367/Logo_ohkw4c.png"} alt="Poster" className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-gradient-to-t from-neutral-900 md:bg-gradient-to-r md:from-transparent md:to-neutral-900/60"></div>
                    </div>

                    <div className="flex-1 p-8">
                      <div className="flex justify-between items-start mb-6">
                        <div>
                          <p className="text-orange-500 font-bold text-xs uppercase tracking-widest mb-1">Electronic Entry</p>
                          <h2 className="text-3xl font-bold text-white leading-tight">{ticketData.eventTitle}</h2>
                        </div>
                        <Ticket className="text-neutral-700 w-10 h-10" />
                      </div>

                      <div className="grid grid-cols-1 gap-4 text-sm text-gray-300">
                        <div className="flex items-center gap-3"><Calendar className="w-4 h-4 text-orange-500" /><span>{new Date(ticketData.eventDate).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</span></div>
                        <div className="flex items-center gap-3"><MapPin className="w-4 h-4 text-orange-500" /><span>{ticketData.venue}, {ticketData.city}</span></div>
                        {ticketData.artistName && <div className="flex items-center gap-3"><Mic2 className="w-4 h-4 text-orange-500" /><span>{ticketData.artistName}</span></div>}
                        <div className="flex items-center gap-3"><Ticket className="w-4 h-4 text-orange-500" /><span>{ticketData.quantity} Reserved Tickets</span></div>
                      </div>

                      <div className="mt-8 pt-6 border-t border-neutral-800 flex items-end justify-between">
                        <div><p className="text-gray-500 text-xs uppercase">Total Paid</p><p className="text-2xl font-black text-white">Rs. {ticketData.totalAmount}</p></div>
                        <div className="text-right"><p className="text-gray-500 text-xs uppercase">ID</p><p className="text-sm font-mono text-neutral-400">#{ticketData.eventId.slice(-8).toUpperCase()}</p></div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* ORIGINAL PRINTABLE TICKET (Hidden on Web, visible in PDF) */}
                <div ref={ticketRef} className="hidden">
                  <div className="ticket">
                    <div className="logo-section">
                      <img src="https://res.cloudinary.com/djs3txboe/image/upload/v1763273367/Logo_ohkw4c.png" style={{ width: '80px' }} />
                      <div className="brand-name">HIMALAYAN HARMONICS</div>
                      <div className="brand-tagline">Where Music Meets the Mountains</div>
                    </div>
                    <div className="event-title">{ticketData.eventTitle}</div>
                    <div className="ticket-details">
                      <div className="detail-row"><span className="detail-label">🎟️ Ticket ID:</span><span>{ticketData.eventId.slice(-8).toUpperCase()}</span></div>
                      <div className="detail-row"><span className="detail-label">📅 Date:</span><span>{new Date(ticketData.eventDate).toLocaleDateString()}</span></div>
                      <div className="detail-row"><span className="detail-label">📍 Venue:</span><span>{ticketData.venue}, {ticketData.city}</span></div>
                      {ticketData.artistName && <div className="detail-row"><span className="detail-label">🎤 Artist:</span><span>{ticketData.artistName}</span></div>}
                      <div className="detail-row"><span className="detail-label">🎫 Quantity:</span><span>{ticketData.quantity}</span></div>
                    </div>
                    <div className="total-amount">Total Paid: Rs. {ticketData.totalAmount}</div>
                    <div className="barcode">|||||||||||||||||||||||||||||||</div>
                    <div className="footer">
                      <p>This is a valid electronic ticket. Please present this at the venue entrance.</p>
                      <p>🎵 Thank you for supporting live music! 🎵</p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-4">
                  <button onClick={downloadPDF} className="flex-1 bg-orange-600 hover:bg-orange-500 text-white font-bold py-4 px-6 rounded-2xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-orange-600/20"><Printer className="w-5 h-5" />Print / Save PDF</button>
                  <button onClick={() => router.push("/events")} className="flex-1 bg-neutral-800 hover:bg-neutral-700 text-white font-bold py-4 px-6 rounded-2xl flex items-center justify-center gap-2 transition-all"><ChevronLeft className="w-5 h-5" />Explore More</button>
                </div>
              </div>
            ) : null}
          </div>
        );
      case "error": return <div className="text-center"><XCircle className="w-20 h-20 text-red-500 mx-auto mb-4" /><h1 className="text-3xl font-bold">Payment Failed</h1><button onClick={() => router.push("/events")} className="mt-6 px-8 py-3 bg-neutral-800 rounded-xl">Try Again</button></div>;
      case "cancel": return <div className="text-center"><AlertCircle className="w-20 h-20 text-yellow-500 mx-auto mb-4" /><h1 className="text-3xl font-bold">Payment Cancelled</h1><button onClick={() => router.push("/events")} className="mt-6 px-8 py-3 bg-neutral-800 rounded-xl">Back to Events</button></div>;
      default: return <div className="text-center"><h1 className="text-xl text-gray-500 animate-pulse">Confirming payment...</h1></div>;
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col">
      <Header />
      <main className="flex-grow flex flex-col items-center justify-center px-4 py-16 relative">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-orange-900/10 via-black to-black -z-10"></div>
        {renderMessage()}
      </main>
      <Footer />
    </div>
  );
}