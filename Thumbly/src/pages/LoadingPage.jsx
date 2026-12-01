export default function LoadingPage() {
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