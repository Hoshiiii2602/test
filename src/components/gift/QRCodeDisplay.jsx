import React from 'react';

// Simple QR code display using a free QR API
export default function QRCodeDisplay({ value, size = 80 }) {
  const encoded = encodeURIComponent(value);
  const src = `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encoded}&bgcolor=FFFFFF&color=3D1C02&margin=4`;

  return (
    <img
      key={src}
      src={src}
      alt="QR Code"
      width={size}
      height={size}
      className="rounded-lg"
      style={{ imageRendering: 'pixelated' }}
    />
  );
}