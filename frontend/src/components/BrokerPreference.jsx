import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

export const BROKERS = ['Zerodha', 'Angel One', 'Dhan', 'Kotak Neo'];

const temporaryBrokerChoices = new Map();
const fieldStyle = { display: 'grid', gap: 6 };
const selectStyle = {
  width: '100%',
  minHeight: 40,
  padding: '8px 10px',
  borderRadius: 8,
  border: '1px solid #454550',
  background: '#191a22',
  color: '#f5f6f8',
};

function validBroker(broker) {
  return BROKERS.includes(broker) ? broker : '';
}

function preferenceKey(userId) {
  return userId == null ? null : 'orbiquant:preferred-broker:' + userId;
}

export function withBroker(path, choice) {
  const broker = validBroker(choice);
  return broker ? path + '?' + new URLSearchParams({ broker }) : path;
}

export function useBrokerQuery() {
  const [params, setParams] = useSearchParams();
  const values = params.getAll('broker');
  const broker = values.length === 1 ? validBroker(values[0]) : '';
  const setBroker = useCallback(choice => {
    setParams(current => {
      const next = new URLSearchParams(current);
      const validChoice = validBroker(choice);
      if (validChoice) next.set('broker', validChoice);
      else next.delete('broker');
      return next;
    }, { replace: true });
  }, [setParams]);
  return [broker, setBroker];
}

function loadPreferredBroker(userId) {
  const key = preferenceKey(userId);
  if (!key) return '';
  if (temporaryBrokerChoices.has(key)) return temporaryBrokerChoices.get(key);
  try {
    return validBroker(window.localStorage.getItem(key));
  } catch {
    return '';
  }
}

export function savePreferredBroker(userId, choice) {
  const key = preferenceKey(userId);
  if (!key) return;
  const broker = validBroker(choice);
  try {
    if (broker) window.localStorage.setItem(key, broker);
    else window.localStorage.removeItem(key);
    temporaryBrokerChoices.delete(key);
  } catch {
    temporaryBrokerChoices.set(key, broker);
  }
}

export function BrokerPreferenceSelect({ broker, onChange, disabled }) {
  return (
    <label style={fieldStyle}>
      Preferred broker
      <select
        name="preferred_broker"
        value={broker}
        onChange={event => onChange(event.target.value)}
        disabled={disabled}
        style={selectStyle}
      >
        <option value="">Select a broker</option>
        {BROKERS.map(name => <option key={name} value={name}>{name}</option>)}
      </select>
    </label>
  );
}

export function AccountBrokerPreference({ userId }) {
  const [incoming, clearBrokerQuery] = useBrokerQuery();
  const [broker, setBroker] = useState(() => loadPreferredBroker(userId));

  useEffect(() => {
    if (!incoming) return;
    savePreferredBroker(userId, incoming);
    setBroker(incoming);
    clearBrokerQuery('');
  }, [incoming, userId, clearBrokerQuery]);

  function changeBroker(choice) {
    savePreferredBroker(userId, choice);
    setBroker(choice);
  }

  return <BrokerPreferenceSelect broker={incoming || broker} onChange={changeBroker} />;
}
