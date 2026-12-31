import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#EAEAE7] text-[#111111] flex items-center justify-center px-5 pt-20 pb-12">
      <div className="max-w-md w-full bg-white border border-black/[0.08] rounded-[4px] p-8 text-center">
        <p className="text-[11px] font-mono uppercase tracking-[0.08em] text-[#767E85] mb-2">
          Error 404
        </p>
        <h1 className="text-3xl font-normal tracking-[-0.03em] mb-3">
          Page not found
        </h1>
        <p className="text-sm text-[#686C70] mb-7 leading-relaxed">
          The page you are looking for does not exist or may have been moved.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5">
          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center px-5 h-9 rounded-[2px] bg-[#080808] hover:bg-[#1D1D1D] text-white text-[12px] font-medium transition-colors"
          >
            Go Home
          </Link>
          <Link
            href="/validate"
            className="w-full sm:w-auto inline-flex items-center justify-center px-5 h-9 rounded-[2px] border border-black/[0.12] bg-white hover:border-black/30 text-[#111111] text-[12px] font-medium transition-colors"
          >
            Validate an Idea
          </Link>
          <Link
            href="/pricing"
            className="w-full sm:w-auto inline-flex items-center justify-center px-5 h-9 rounded-[2px] border border-black/[0.12] bg-white hover:border-black/30 text-[#111111] text-[12px] font-medium transition-colors"
          >
            Pricing
          </Link>
        </div>
      </div>
    </div>
  );
}
