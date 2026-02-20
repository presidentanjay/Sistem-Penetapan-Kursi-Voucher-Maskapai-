
import { db } from './db';

export interface VoucherData {
    crew_name: string;
    crew_id: string;
    flight_number: string;
    flight_date: string;
    aircraft_type: string;
}

export class VoucherRepo {
    static checkExists(flightNumber: string, date: string): Promise<boolean> {
        return new Promise((resolve, reject) => {
            db.get(
                'SELECT 1 FROM vouchers WHERE flight_number = ? AND flight_date = ?',
                [flightNumber, date],
                (err, row) => {
                    if (err) reject(err);
                    else resolve(!!row);
                }
            );
        });
    }

    static create(data: VoucherData, seats: string[]): Promise<void> {
        return new Promise((resolve, reject) => {
            const stmt = db.prepare(`
        INSERT INTO vouchers (
          crew_name, crew_id, flight_number, flight_date, aircraft_type,
          seat1, seat2, seat3
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `);

            stmt.run(
                [
                    data.crew_name,
                    data.crew_id,
                    data.flight_number,
                    data.flight_date,
                    data.aircraft_type,
                    seats[0],
                    seats[1],
                    seats[2]
                ],
                function (err) {
                    if (err) {
                        // Check for UNIQUE constraint violation
                        if (err.message.includes('UNIQUE constraint failed')) {
                            reject(new Error('Voucher already exists for this flight and date'));
                        } else {
                            reject(err);
                        }
                    } else {
                        resolve();
                    }
                }
            );
            stmt.finalize();
        });
    }
}
