import { getStatus } from '../lib/status-labels';

interface Props {
  status: string;
  trackingNumber: string;
}

export default function StatusSection({ status, trackingNumber }: Props) {
  const info = getStatus(status);
  return (
    <div className="px-6 py-5 text-center">
      <div className={`w-12 h-12 rounded-full ${info.bgColor} flex items-center justify-center mx-auto mb-2.5 text-2xl`}>
        {info.icon}
      </div>
      <span className={`inline-block px-3 py-1 rounded-full text-[13px] font-semibold ${info.bgColor} ${info.textColor}`}>
        {info.label}
      </span>
      <h1 className="text-lg font-bold mt-2">Dein Paket: {info.label}</h1>
      {trackingNumber && (
        <p className="text-[13px] text-gray-500 mt-0.5">Tracking-Nummer: {trackingNumber}</p>
      )}
    </div>
  );
}
