
export const AIRCRAFT_CONFIG = {
    'ATR': { rows: 18, seats: ['A', 'C', 'D', 'F'] },
    'Airbus 320': { rows: 32, seats: ['A', 'B', 'C', 'D', 'E', 'F'] },
    'Boeing 737 Max': { rows: 32, seats: ['A', 'B', 'C', 'D', 'E', 'F'] },
};

export type AircraftType = keyof typeof AIRCRAFT_CONFIG;

export function generateSeats(aircraftType: AircraftType): string[] {
    const config = AIRCRAFT_CONFIG[aircraftType];
    if (!config) {
        throw new Error('Invalid aircraft type');
    }

    const seats = new Set<string>();
    while (seats.size < 3) {
        const row = Math.floor(Math.random() * config.rows) + 1;
        const seatIndex = Math.floor(Math.random() * config.seats.length);
        const seatLetter = config.seats[seatIndex];
        seats.add(`${row}${seatLetter}`);
    }

    return Array.from(seats).sort((a, b) => {
        // Sort logic: Row number then Seat letter
        const rowA = parseInt(a);
        const rowB = parseInt(b);
        if (rowA !== rowB) return rowA - rowB;
        return a.slice(-1).localeCompare(b.slice(-1));
    });
}
