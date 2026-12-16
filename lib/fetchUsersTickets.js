export async function fetchUsersTickets({pageParam = 1, signal}) {
    const res = await fetch(`/api/ticket?page=${pageParam}&limit=10`, {signal});

    const data = await res.json();

    if (!res.ok) {
        throw new Error(data.message || "خطا در دریافت تیکت‌ها.");
    }

    return data;
}

export async function fetchTicket(ticketId) {
    const res = await fetch(`/api/ticket/${ticketId}`);

    const data = await res.json();

    if (!res.ok) {
        throw new Error(data.message || "خطا در دریافت تیکت.");
    }

    return data.ticket;
}