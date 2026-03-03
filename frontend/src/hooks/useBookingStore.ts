import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface BookingState {
    startDate: string | null;
    endDate: string | null;
    setDates: (start: Date | null, end: Date | null) => void;
    resetDates: () => void;
}

export const useBookingStore = create<BookingState>()(
    persist(
        (set) => ({
            startDate: null,
            endDate: null,
            setDates: (start, end) => set({
                startDate: start ? start.toISOString() : null,
                endDate: end ? end.toISOString() : null
            }),
            resetDates: () => set({ startDate: null, endDate: null }),
        }),
        {
            name: 'booking-storage',
        }
    )
);
