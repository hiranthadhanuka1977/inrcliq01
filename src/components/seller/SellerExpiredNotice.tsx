import Link from "next/link";

export function SellerExpiredNotice({
  actionHref = "/seller/membership/plan",
  message = "Your subscription has expired. Your data is still here, and you can reactivate to manage Seller Tools again.",
  actionLabel = "Reactivate",
}: {
  actionHref?: string;
  message?: string;
  actionLabel?: string;
}) {
  return (
    <div className="seller-expired-notice" role="status">
      <p>{message}</p>
      <Link href={actionHref} className="btn btn--primary btn--sm">
        {actionLabel}
      </Link>
    </div>
  );
}
