export default function LoadingScreen({ message = 'Loading…' }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[280px] gap-3">
      <div className="h-9 w-9 rounded-full border-2 border-slate-200 border-t-brand-600 animate-spin" />
      <p className="text-sm text-slate-500">{message}</p>
    </div>
  );
}
