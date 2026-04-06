import { useEffect } from "react";

const BOOKING_URL = "https://spor-3.resos.com/booking";

const BookingRedirect = () => {
  useEffect(() => {
    window.location.replace(BOOKING_URL);
  }, []);

  return (
    <p className="min-h-screen flex items-center justify-center text-pub-warm/80 bg-pub-darker">
      Omdirigerer til booking…
    </p>
  );
};

export default BookingRedirect;
