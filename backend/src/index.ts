
import express, { Request, Response } from 'express';
import cors from 'cors';
import { VoucherRepo, VoucherData } from './voucherRepo';
import { generateSeats, AircraftType, AIRCRAFT_CONFIG } from './seatGenerator';

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// Type for request body
interface CheckRequest {
    flightNumber: string;
    date: string;
}

interface GenerateRequest {
    name: string;
    id: string;
    flightNumber: string;
    date: string;
    aircraft: string;
}

// 1) POST /api/check
app.post('/api/check', async (req: Request, res: Response) => {
    try {
        const { flightNumber, date } = req.body as CheckRequest;

        if (!flightNumber || !date) {
            return res.status(400).json({ error: 'Missing flightNumber or date' });
        }

        // Basic date format validation (DD-MM-YYYY or YYYY-MM-DD)
        // The requirement says input/display is DD-MM-YYYY, but standard for BE is usually YYYY-MM-DD or string.
        // We will trust the input matches what is stored for check consistency.

        const exists = await VoucherRepo.checkExists(flightNumber, date);
        res.json({ exists });
    } catch (error: any) {
        console.error('Error in /api/check:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// 2) POST /api/generate
app.post('/api/generate', async (req: Request, res: Response) => {
    try {
        const { name, id, flightNumber, date, aircraft } = req.body as GenerateRequest;

        // Validate inputs
        if (!name || !id || !flightNumber || !date || !aircraft) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        if (!Object.keys(AIRCRAFT_CONFIG).includes(aircraft)) {
            return res.status(400).json({ error: 'Invalid aircraft type' });
        }

        // Double check existence (Application level check)
        const exists = await VoucherRepo.checkExists(flightNumber, date);
        if (exists) {
            return res.status(400).json({ error: 'Vouchers already generated for this flight and date' });
        }

        // Generate Seats
        const seats = generateSeats(aircraft as AircraftType);

        // Save to DB
        const voucherData: VoucherData = {
            crew_name: name,
            crew_id: id,
            flight_number: flightNumber,
            flight_date: date,
            aircraft_type: aircraft
        };

        await VoucherRepo.create(voucherData, seats);

        res.json({ success: true, seats });

    } catch (error: any) {
        console.error('Error in /api/generate:', error);
        if (error.message === 'Voucher already exists for this flight and date') {
            res.status(400).json({ error: error.message });
        } else {
            res.status(500).json({ error: 'Internal Server Error' });
        }
    }
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
