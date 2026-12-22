import { useRef, useState } from 'react';
import { useAuth } from './provider';
import { messageFor, validate } from './session';

export function useAuthForm(registering: boolean) {
  const { login, register } = useAuth();
  const [values, setValues] = useState({ name: '', email: '', password: '', confirm: '' });
  const [busy, setBusy] = useState(false);
  const locked = useRef(false);
  const [error, setError] = useState<string>();
  function field(key: keyof typeof values) {
    return { value: values[key], editable: !busy, onChangeText: (value: string) => {
      setError(undefined);
      setValues(previous => ({ ...previous, [key]: value }));
    } };
  }
  async function submit() {
    if (locked.current) return;
    const problem = validate(values, registering ? values : undefined);
    setError(problem);
    if (problem) return;
    locked.current = true;
    setBusy(true);
    try {
      if (registering) await register(values);
      else await login(values);
    } catch (reason) {
      setError(messageFor(reason));
    } finally {
      locked.current = false;
      setBusy(false);
    }
  }
  return { field, submit, busy, error };
}
