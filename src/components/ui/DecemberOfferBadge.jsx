export default function DecemberOfferBadge({ discount }) {
  return (
    <span className="pointer-events-none absolute -left-7 top-5 z-10 flex w-32 -rotate-45 flex-col items-center bg-red-600 px-2 py-1 text-center text-white shadow-md">
      <span className="text-[9px] font-bold leading-tight sm:text-[10px]">
        December Offer
      </span>
      <span className="text-[11px] font-extrabold leading-tight sm:text-xs">
        {discount}% OFF
      </span>
    </span>
  );
}
