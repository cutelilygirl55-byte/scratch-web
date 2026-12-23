import React from 'react';

export const SCRATCH_EMOJIS = [
  { code: '_meow_', label: 'Meow', src: '/images/emoji/meow.png' },
  { code: '_gobo_', label: 'Gobo', src: '/images/emoji/gobo.png' },
  { code: '_waffle_', label: 'Waffle', src: '/images/emoji/waffle.png' },
  { code: '_taco_', label: 'Taco', src: '/images/emoji/taco.png' },
  { code: '_sushi_', label: 'Sushi', src: '/images/emoji/sushi.png' },
  { code: '_pizza_', label: 'Pizza', src: '/images/emoji/pizza.png' },
  { code: '_apple_', label: 'Apple', src: '/images/emoji/apple.png' },
  { code: '_broccoli_', label: 'Broccoli', src: '/images/emoji/broccoli.png' },
  { code: '_cupcake_', label: 'Cupcake', src: '/images/emoji/cupcake.png' },
  { code: '_cool-cat_', label: 'Cool Cat', src: '/images/emoji/cool-cat.png' },
  { code: '_rainbow-cat_', label: 'Rainbow', src: '/images/emoji/rainbow-cat.png' },
  { code: '_love-it-cat_', label: 'Love It', src: '/images/emoji/love-it-cat.png' },
  { code: '_fav-it-cat_', label: 'Fav It', src: '/images/emoji/fav-it-cat.png' },
  { code: '_10mil_', label: 'Party', src: '/images/emoji/10mil.png' },
  { code: '_pride_', label: 'Pride', src: '/images/emoji/pride.png' }
];

const EMOJI_MAP = Object.fromEntries(SCRATCH_EMOJIS.map((e) => [e.code, e]));

const TOKEN_REGEX = /(_meow_|_gobo_|_waffle_|_taco_|_sushi_|_pizza_|_apple_|_broccoli_|_cupcake_|_cool-cat_|_rainbow-cat_|_love-it-cat_|_fav-it-cat_|_10mil_|_pride_)/g;

export function renderCommentWithEmojis(text) {
  if (!text) return null;
  const parts = String(text).split(TOKEN_REGEX);
  return parts.map((part, idx) => {
    const found = EMOJI_MAP[part];
    if (found) {
      return (
        <img
          key={idx}
          src={found.src}
          alt={found.label}
          title={found.code}
          className="inline-scratch-emoji"
        />
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}
