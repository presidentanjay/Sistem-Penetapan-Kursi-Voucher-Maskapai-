
import { useState } from 'react'
import './App.css'

function App() {
  const [formData, setFormData] = useState({
    name: '',
    id: '',
    flightNumber: '',
    date: '', // DD-MM-YYYY format from input
    aircraft: 'ATR'
  });

  const [seats, setSeats] = useState<string[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    // Reset error/seats on change? Maybe not needed.
  };

  // Helper: DD-MM-YYYY -> YYYY-MM-DD
  const parseDate = (dateStr: string): string | null => {
    // Regex for DD-MM-YYYY
    const conflict = dateStr.match(/^(\d{2})-(\d{2})-(\d{4})$/);
    if (!conflict) return null;
    return `${conflict[3]}-${conflict[2]}-${conflict[1]}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSeats(null);
    setLoading(true);

    try {
      const formattedDate = parseDate(formData.date);
      if (!formattedDate) {
        throw new Error('Invalid date format. Use DD-MM-YYYY');
      }

      // 1. Check existence
      const checkRes = await fetch('http://localhost:3000/api/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          flightNumber: formData.flightNumber,
          date: formattedDate // Send YYYY-MM-DD to backend
        })
      });

      if (!checkRes.ok) {
        throw new Error('Failed to check voucher existence');
      }

      const checkData = await checkRes.json();
      if (checkData.exists) {
        throw new Error('Vouchers already generated for this flight and date');
      }

      // 2. Generate
      const generateRes = await fetch('http://localhost:3000/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          id: formData.id,
          flightNumber: formData.flightNumber,
          date: formattedDate, // Send YYYY-MM-DD to backend
          aircraft: formData.aircraft
        })
      });

      const generateData = await generateRes.json();
      if (!generateRes.ok) {
        throw new Error(generateData.error || 'Failed to generate vouchers');
      }

      setSeats(generateData.seats);

    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container">
      <h1 className="title">Voucher Seat Assignment</h1>
      <div className="card">
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Crew Name</label>
            <input
              type="text"
              name="name"
              placeholder="e.g. John Doe"
              value={formData.name}
              onChange={handleInputChange}
              required
            />
          </div>
          <div className="form-group">
            <label>Crew ID</label>
            <input
              type="text"
              name="id"
              placeholder="e.g. 123456"
              value={formData.id}
              onChange={handleInputChange}
              required
            />
          </div>
          <div className="form-group">
            <label>Flight Number</label>
            <input
              type="text"
              name="flightNumber"
              placeholder="e.g. GA101"
              value={formData.flightNumber}
              onChange={handleInputChange}
              required
            />
          </div>
          <div className="form-group">
            <label>Flight Date</label>
            <input
              type="text"
              name="date"
              placeholder="DD-MM-YYYY"
              value={formData.date}
              onChange={handleInputChange}
              required
              pattern="\d{2}-\d{2}-\d{4}"
            />
          </div>
          <div className="form-group">
            <label>Aircraft Type</label>
            <select name="aircraft" value={formData.aircraft} onChange={handleInputChange}>
              <option value="ATR">ATR (Rows 1-18, A/C/D/F)</option>
              <option value="Airbus 320">Airbus 320 (Rows 1-32, A-F)</option>
              <option value="Boeing 737 Max">Boeing 737 Max (Rows 1-32, A-F)</option>
            </select>
          </div>
          <button type="submit" className="submit-btn" disabled={loading}>
            {loading ? 'Processing Validation...' : 'Generate Assignment'}
          </button>
        </form>

        {error && <div className="error-message">{error}</div>}

        {seats && (
          <div className="seats-container">
            <h3>Assigned Seats</h3>
            <div className="seats">
              {seats.map(seat => (
                <div key={seat} className="seat"><span>{seat}</span></div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default App
