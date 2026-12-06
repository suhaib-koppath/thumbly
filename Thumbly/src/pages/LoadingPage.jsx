export default function LoadingPage({type}) {
  if (type == "ServiceCard")
    return (
      <div className="mt-2 rounded-xl border border-black/10 bg-white overflow-hidden animate-pulse">
        {/* Top image / header area */}
        <div className="h-44 w-full bg-black/20" />

        {/* Bottom text & footer area */}
        <div className="p-4 space-y-3">
          <div className="h-3.5 w-full rounded bg-black/15" />
          <div className="h-3.5 w-4/5 rounded bg-black/15" />

          <div className="pt-2 flex items-center justify-between">
            <div className="h-3.5 w-20 rounded bg-black/15" />
            <div className="h-3.5 w-24 rounded bg-black/15" />
          </div>
        </div>
      </div>
    );
  return (
    <div className="mt-8 min-h-screen flex justify-center p-4">
      <div className="w-full max-w-4xl space-y-4">
        <div className="h-10 w-60 rounded-2xl bg-black/20 animate-pulse" />
        <div className="h-8 w-30 rounded-2xl bg-black/20 animate-pulse" />

        <div className="h-54 w-full rounded-2xl bg-black/20 animate-pulse" />

        <div className="grid grid-cols-2 gap-4">
          <div className="h-24 rounded-xl bg-black/20 animate-pulse" />
          <div className="h-24 rounded-xl bg-black/20 animate-pulse" />
        </div>

        {/* <div className="h-12 w-full rounded-xl bg-black/20 animate-pulse" /> */}
        <div className="grid grid-cols-3 gap-4">
          <div className="h-24 rounded-xl bg-black/20 animate-pulse" />
          <div className="h-24 rounded-xl bg-black/20 animate-pulse" />
          <div className="h-24 rounded-xl bg-black/20 animate-pulse" />
        </div>
      </div>
    </div>
  );
}
