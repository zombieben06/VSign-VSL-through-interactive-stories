import { memo } from 'react';
import { CHARACTERS } from '../data/characters';

const sprites = import.meta.glob('../assets/characters/cast/*.webp', {
  eager: true, import: 'default', query: '?url',
});

function PersonImage({ id, mood = 'happy', className = '' }) {
  const character = CHARACTERS[id];
  if (!character) return null;
  const expression = mood === 'sad' ? 'sad' : 'happy';
  const src = sprites[`../assets/characters/cast/${id}--${expression}.webp`];
  return (
    <img
      src={src} alt={character.name} width="242" height="372"
      className={`object-contain object-bottom ${className}`} draggable={false}
    />
  );
}

export const Person = memo(PersonImage);
