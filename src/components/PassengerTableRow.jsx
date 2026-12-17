import React from 'react';
import { formatPassengerData } from '../utils/pnrHelpers';

export default function PassengerTableRow({ passenger }) {
  const { currentClean, bookingClean, chance, isConfirmed, coachBerth, ageGender } = formatPassengerData(passenger);
  const statusClass = isConfirmed ? 'status-cnf' : 'status-wl';

  return (
    <tr>
      <td className="passenger-sno">
        <span className="passenger-badge">P{passenger.passenger_number}</span>
      </td>
      <td>
        <div className="pnr-list-passenger-name-cell">
          <span className="passenger-name">{passenger.name || 'Passenger'}</span>
          {ageGender && <span className="passenger-age-gender">{ageGender}</span>}
        </div>
      </td>
      <td className="detail-value">{passenger.sai_connect_id || '-'}</td>
      <td className="passenger-booking">{bookingClean}</td>
      <td>
        <div className="pnr-list-current-cell">
          <span className={`status-text ${statusClass}`}>{currentClean}</span>
          {chance && <span className="chance-badge">{chance}</span>}
        </div>
      </td>
      <td className="passenger-coach">{coachBerth}</td>
    </tr>
  );
}
