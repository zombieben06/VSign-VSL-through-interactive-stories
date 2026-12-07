import { useCallback, useEffect, useRef, useState } from 'react';

export function useArenaRoom(code, name, avatar) {
  const [identity] = useState(() => ({ id: globalThis.crypto?.randomUUID?.() ?? String(Math.random()), name: name.slice(0, 40), avatar }));
  const [peer, setPeer] = useState(null);
  const [raceId, setRaceId] = useState(null);
  const [opponent, setOpponent] = useState(null);
  const [disconnected, setDisconnected] = useState(false);
  const channel = useRef(null);
  const paired = useRef(null);
  const activeRace = useRef(null);
  const progress = useRef(null);
  const supported = typeof BroadcastChannel === 'function';

  const send = useCallback((type, details = {}) => {
    channel.current?.postMessage({ type, from: identity, ...details });
  }, [identity]);

  const adoptRace = useCallback((id) => {
    activeRace.current = id;
    progress.current = null;
    setRaceId(id);
    setOpponent(null);
    setDisconnected(false);
  }, []);

  useEffect(() => {
    if (!supported) return;
    const local = new BroadcastChannel('vsign-race-room-' + code);
    channel.current = local;
    local.onmessage = ({ data }) => {
      const { type, from, to, id, score } = data ?? {};
      if (!from?.id || from.id === identity.id || (to && to !== identity.id)) return;
      if (paired.current && paired.current.id !== from.id) return;
      if (type === 'hello' || type === 'welcome') {
        if (!paired.current) {
          paired.current = from;
          setPeer(from);
          setDisconnected(false);
        }
        if (type === 'hello') send('welcome', { to: from.id });
        if (activeRace.current && progress.current) send('progress', { id: activeRace.current, score: progress.current, to: from.id });
      }
      if (type === 'leave') {
        paired.current = null;
        setPeer(null);
        setDisconnected(true);
      }
      if (type === 'start' && paired.current?.id === from.id && from.id < identity.id && typeof id === 'string') adoptRace(id);
      if (type === 'progress' && paired.current?.id === from.id && id === activeRace.current && score) setOpponent(score);
    };
    const leave = () => send('leave', { to: paired.current?.id });
    window.addEventListener('pagehide', leave);
    send('hello');
    return () => {
      window.removeEventListener('pagehide', leave);
      leave();
      local.close();
      channel.current = null;
      paired.current = null;
    };
  }, [code, supported, identity, send, adoptRace]);

  const host = peer ? identity.id < peer.id : false;
  const start = () => {
    if (!host) return;
    const id = globalThis.crypto?.randomUUID?.() ?? String(Date.now());
    adoptRace(id);
    send('start', { id, to: peer.id });
  };

  const publish = useCallback((score) => {
    progress.current = score;
    if (paired.current && activeRace.current) send('progress', { id: activeRace.current, score, to: paired.current.id });
  }, [send]);

  return { identity, peer, raceId, opponent, disconnected, supported, host, start, publish };
}
