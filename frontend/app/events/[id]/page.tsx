"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import { Calendar, MapPin, Ticket, Smartphone, CreditCard, Users, Minus, Plus } from "lucide-react";
import { useUser } from "@/app/auth/hooks/useUser";
import { toast } from "react-hot-toast"; // Make sure you have react-hot-toast installed

interface Event {
  id: string;
  event_title: string;
  poster_url: string;
  event_date: string;
  venue: string;
  city: string;
  genre: string;
  artist_name?: string;
  ticket_price?: string;
  event_type?: "artist" | "organizer";
  artist?: {
    id: string;
    stage_name: string;
    profile_picture_url: string;
    email: string;
    city: string;
  };
  organizer?: {
    id: string;
    organizer_name: string;
    logo_url: string;
    email: string;
    city: string;
    is_venue_owner: boolean;
    venue_name: string;
  };
}

export default function EventInfoPage() {
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [numberOfPeople, setNumberOfPeople] = useState(1);
  const [isProcessingEsewa, setIsProcessingEsewa] = useState(false);
  const [isProcessingStripe, setIsProcessingStripe] = useState(false);
  const params = useParams();
  const router = useRouter();
  const eventId = params.id as string;
  const { user, loading: userLoading } = useUser();

  useEffect(() => {
    if (eventId) {
      fetchEventDetails();
    }
  }, [eventId]);

  const fetchEventDetails = async () => {
    try {
      setLoading(true);
      const response = await fetch(`http://localhost:8000/dashboard/events/${eventId}`, {
        credentials: 'include',
        headers: {
          'Accept': 'application/json',
        },
      });
      
      if (!response.ok) {
        throw new Error(`Failed to fetch event details`);
      }
      
      const data = await response.json();
      setEvent(data.event);
    } catch (err: any) {
      console.error("Error fetching event details:", err);
      setError("Failed to load event. The event may not exist or has been removed.");
    } finally {
      setLoading(false);
    }
  };

  // Format date
  const formatEventDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  // Theme color based on genre
  const getThemeColor = () => {
    if (!event?.genre) return "#F97316";
    const genre = event.genre.toLowerCase();
    if (genre.includes("hip-hop") || genre.includes("rap")) return "#FFD700";
    if (genre.includes("rock") || genre.includes("metal")) return "#D40000";
    if (genre.includes("electronic") || genre.includes("dance")) return "#00E5FF";
    if (genre.includes("jazz") || genre.includes("blues")) return "#D6C7A1";
    return "#F97316";
  };

  const getNumericPrice = (price: string | undefined): number => {
    if (!price) return 0;
    const cleaned = price.replace(/,/g, "");
    const numbers = cleaned.match(/\d+/g);
    if (!numbers) return 0;
    return parseInt(numbers[0], 10);
  };

  // Check if ticket is free
  const isTicketFree = (): boolean => {
    if (!event?.ticket_price) return false;
    return event.ticket_price === "0" || event.ticket_price.toLowerCase() === "free";
  };

  // Calculate total price
  const calculateTotalPrice = (): number => {
    const pricePerTicket = getNumericPrice(event?.ticket_price);
    const total = pricePerTicket * numberOfPeople;
    return total;
  };

  // Handle number of people change
  const incrementPeople = () => {
    setNumberOfPeople(prev => prev + 1);
  };

  const decrementPeople = () => {
    if (numberOfPeople > 1) {
      setNumberOfPeople(prev => prev - 1);
    }
  };

  const handlePayment = async (method: 'esewa' | 'stripe') => {
    if (isTicketFree()) {
      toast.success("This is a free event. No payment required!");
      return;
    }

    if (!user) {
      toast.error("Please login to continue");
      router.push("/auth/login");
      return;
    }

    if (!event?.event_type) {
      toast.error("Event type missing. Please refresh the page.");
      return;
    }

    // Set loading state based on payment method
    if (method === 'esewa') {
      setIsProcessingEsewa(true);
    } else {
      setIsProcessingStripe(true);
    }

    try {
      const pricePerTicket = getNumericPrice(event.ticket_price);
      const totalAmount = pricePerTicket * numberOfPeople;

      const payload = {
        amount: pricePerTicket,
        quantity: numberOfPeople,
        eventId: event.id,
        userId: user.id,
        eventType: event.event_type,
        totalAmount,
      };

      // Show redirect toast
      toast.loading(`Redirecting to ${method === 'stripe' ? 'Stripe' : 'eSewa'}...`, {
        duration: 3000,
      });

      if (method === "stripe") {
        const res = await fetch("http://localhost:8000/payments/stripe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();

        if (data.url) {
          window.location.href = data.url;
          return;
        } else {
          throw new Error("No checkout URL returned from Stripe");
        }
      }

      if (method === "esewa") {
        const res = await fetch("http://localhost:8000/payments/esewa", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data?.error || "eSewa initiation failed");
        }
        if (!data.url || !data.formData) {
          throw new Error("Invalid eSewa response");
        }

        const form = document.createElement("form");
        form.method = "POST";
        form.action = data.url;

        Object.entries(data.formData).forEach(([key, value]) => {
          const input = document.createElement("input");
          input.type = "hidden";
          input.name = key;
          input.value = String(value);
          form.appendChild(input);
        });

        document.body.appendChild(form);
        form.submit();
        return;
      }
    } catch (error: any) {
      console.error("Payment error:", error);
      toast.error(error.message || "Payment processing failed. Please try again.");
      
      // Reset loading states on error
      if (method === 'esewa') {
        setIsProcessingEsewa(false);
      } else {
        setIsProcessingStripe(false);
      }
    }
    // Note: We don't reset loading states on success because the page will redirect
  };

  // Back button component
  const BackButton = () => (
    <div className="mb-8">
      <button
        onClick={() => router.back()}
        className="flex items-center gap-2 text-gray-400 hover:text-orange-600 transition-colors group font-abhaya"
      >
        <i className="fas fa-arrow-left group-hover:-translate-x-1 transition-transform"></i>
        <span>Back</span>
      </button>
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-black text-white">
        <Header />
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
        </div>
        <Footer />
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="min-h-screen bg-black text-white">
        <Header />
        <div className="flex flex-col items-center justify-center h-64 px-4">
          <p className="text-red-400 text-lg mb-4 text-center">{error || "Event not found"}</p>
          <button
            onClick={() => router.push("/events")}
            className="px-4 py-2 bg-orange-500 text-white font-abhaya rounded-lg hover:bg-orange-600 transition-colors flex items-center gap-2"
          >
            <i className="fas fa-arrow-left"></i>
            Back to All Events
          </button>
        </div>
        <Footer />
      </div>
    );
  }

  const themeColor = getThemeColor();
  const formattedDate = formatEventDate(event.event_date);
  const pricePerTicketNumeric = getNumericPrice(event.ticket_price);
  const totalPrice = calculateTotalPrice();
  const isFree = isTicketFree();
  const originalPrice = event.ticket_price || "0";

  return (
    <div className="min-h-screen bg-black text-white">
      <Header />

      {/* MAIN CONTENT */}
      <main className="px-4 md:px-10 py-10 max-w-7xl mx-auto">
        <BackButton />

        {/* Hero Section with Event Poster */}
        <div className="relative h-[50vh] md:h-[60vh] w-full mb-12 rounded-xl overflow-hidden">
          <div className="absolute inset-0 w-full h-full">
            <img
              src={event.poster_url || "https://res.cloudinary.com/djs3txboe/image/upload/v1763273367/Logo_ohkw4c.png"}
              alt={event.event_title}
              className="w-full h-full object-cover"
              onError={(e) => {
                e.currentTarget.src = "https://res.cloudinary.com/djs3txboe/image/upload/v1763273367/Logo_ohkw4c.png";
              }}
            />
          </div>
          
          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent" />
          
          {/* Event Title & Info Overlay */}
          <div className="absolute bottom-0 left-0 right-0 p-6 md:p-12">
            <div className="max-w-6xl mx-auto">
              {/* Genre and City Pills */}
              <div className="flex flex-wrap items-center gap-3 mb-4">
                {event.genre && (
                  <span 
                    className="px-3 py-1 rounded-full text-xs font-medium"
                    style={{ 
                      backgroundColor: `${themeColor}20`,
                      color: themeColor,
                      border: `1px solid ${themeColor}40`
                    }}
                  >
                    {event.genre}
                  </span>
                )}
              </div>
              
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4">
                {event.event_title}
              </h1>
              
              {event.artist_name && (
                <p className="text-gray-300 text-sm md:text-base mb-6">
                  {event.artist_name}
                </p>
              )}
              
              {/* Event Details Section */}
              <div className="space-y-3 max-w-2xl">
                <div className="flex items-center gap-3 text-gray-200">
                  <MapPin size={18} className="text-orange-400 flex-shrink-0" />
                  <span className="text-base md:text-lg">{event.venue}, {event.city}</span>
                </div>
                
                <div className="flex items-center gap-3 text-gray-200">
                  <Calendar size={18} className="text-orange-400 flex-shrink-0" />
                  <span className="text-base md:text-lg">{formattedDate}</span>
                </div>
                
                <div className="flex items-center gap-3 text-gray-200">
                  <Ticket size={18} className="text-orange-400 flex-shrink-0" />
                  <span className="text-base md:text-lg font-semibold">
                    {isFree ? "Free Event" : originalPrice}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Booking Form Section */}
        {!isFree && (
          <div className="max-w-3xl mx-auto">
            <div className="border border-gray-800 rounded-xl bg-black/50 backdrop-blur-sm p-6 md:p-8">
              <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                <Ticket className="text-orange-400" />
                Book Your Tickets
              </h2>
              
              {/* Number of People Selector */}
              <div className="mb-8">
                <label className="block text-sm font-medium text-gray-300 mb-3">
                  Number of People
                </label>
                <div className="flex items-center gap-4">
                  <button
                    onClick={decrementPeople}
                    disabled={numberOfPeople <= 1 || isProcessingEsewa || isProcessingStripe}
                    className="w-10 h-10 rounded-full border border-gray-700 hover:border-orange-500 hover:bg-orange-500/10 transition-all flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Minus size={18} />
                  </button>
                  <div className="flex items-center gap-2">
                    <Users size={20} className="text-gray-400" />
                    <span className="text-2xl font-bold text-white min-w-[3rem] text-center">
                      {numberOfPeople}
                    </span>
                  </div>
                  <button
                    onClick={incrementPeople}
                    disabled={isProcessingEsewa || isProcessingStripe}
                    className="w-10 h-10 rounded-full border border-gray-700 hover:border-orange-500 hover:bg-orange-500/10 transition-all flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Plus size={18} />
                  </button>
                </div>
              </div>
              
              {/* Bill Summary */}
              <div className="border-t border-b border-gray-800 py-6 mb-6">
                <h3 className="text-lg font-semibold mb-4">Bill Summary</h3>
                <div className="space-y-3">
                  <div className="flex justify-between text-gray-300">
                    <span>Ticket Price ({numberOfPeople} × {originalPrice})</span>
                    <span>Rs. {pricePerTicketNumeric * numberOfPeople}</span>
                  </div>
                  <div className="flex justify-between text-gray-300">
                    <span>Service Fee</span>
                    <span>Rs. 0</span>
                  </div>
                  <div className="flex justify-between text-lg font-bold pt-3 border-t border-gray-800">
                    <span>Total Amount</span>
                    <span className="text-orange-400">Rs. {totalPrice}</span>
                  </div>
                </div>
              </div>
              
              {/* Payment Buttons */}
              <div className="space-y-3">
                <button
                  onClick={() => handlePayment('esewa')}
                  disabled={isProcessingEsewa || isProcessingStripe}
                  className="w-full py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isProcessingEsewa ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      Processing...
                    </>
                  ) : (
                    <>
                      <Smartphone size={20} />
                      Pay Rs. {totalPrice} via eSewa
                    </>
                  )}
                </button>
                
                <button
                  onClick={() => handlePayment('stripe')}
                  disabled={isProcessingEsewa || isProcessingStripe}
                  className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isProcessingStripe ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      Processing...
                    </>
                  ) : (
                    <>
                      <CreditCard size={20} />
                      Pay Rs. {totalPrice} via Stripe
                    </>
                  )}
                </button>
              </div>
              
              <p className="text-xs text-center text-gray-500 mt-6">
                Secure checkout powered by Himalayan Harmonics
              </p>
            </div>
          </div>
        )}
        
        {/* Free Event Message */}
        {isFree && (
          <div className="max-w-3xl mx-auto text-center">
            <div className="border border-green-800/50 bg-green-900/20 rounded-xl p-8">
              <Ticket className="text-green-400 w-12 h-12 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-green-400 mb-2">Free Event!</h2>
              <p className="text-gray-300 mb-4">
                This is a free event. No payment required.
              </p>
              <button
                onClick={() => {
                  toast.success("Registration confirmed! You'll receive a confirmation email shortly.");
                }}
                className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-all"
              >
                Register for Free
              </button>
            </div>
          </div>
        )}
        
        {/* Admin Notification */}
        <div className="text-center mt-8">
          <p className="text-xs text-gray-500">
            If there is any change in the event, you'll receive a mail from admin.
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
}