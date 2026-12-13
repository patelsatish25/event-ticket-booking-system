import api from "./api";

export const getMyBookings = () => {
    return api.get("/bookings/me");
};

export const cancelBooking = (bookingId) => {
    return api.post(`/bookings/${bookingId}/cancel`);
};