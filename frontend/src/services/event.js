import api from "./api";

export const getEvents = async (userData) => {
    const response = await api.get("/events");

    return response.data;
};

export const getEventByid=async (id)=>
{
   
    const response = await api.get(`/events/${id}/events`);
    return response.data;
}
export const createEvent = async (eventData) => {
    const response = await api.post("/events", eventData);
    return response.data;
};

export const updateEvent=async()=>{

}
export const deleteEvent = (id) => {
    return api.delete(`/events/${id}`);
};
export const addSeats = (id, seats) => {
    return api.post(`/events/${id}/add-seats`, { seats });
};