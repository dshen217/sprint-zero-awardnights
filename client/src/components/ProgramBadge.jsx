const COLORS = {
  hyatt: 'bg-sky-50 text-sky-800 border-sky-200',
  marriott: 'bg-rose-50 text-rose-800 border-rose-200',
  hilton: 'bg-blue-50 text-blue-800 border-blue-200',
  ihg: 'bg-emerald-50 text-emerald-800 border-emerald-200',
};

export default function ProgramBadge({ hotel }) {
  return (
    <span
      data-testid="program-label"
      className={`inline-block rounded-full border px-2 py-0.5 text-xs font-medium ${COLORS[hotel.program] || ''}`}
    >
      {hotel.program_name}
    </span>
  );
}
