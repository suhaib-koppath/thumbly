export default function LoadingPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-4xl space-y-4">
        
        <div className="h-64 w-full rounded-2xl bg-black/20 animate-pulse" />

        <div className="grid grid-cols-2 gap-4">
          <div className="h-24 rounded-xl bg-black/20 animate-pulse" />
          <div className="h-24 rounded-xl bg-black/20 animate-pulse" />
        </div>

        <div className="h-12 w-full rounded-xl bg-black/20 animate-pulse" />
      </div>
    </div>
  );
}