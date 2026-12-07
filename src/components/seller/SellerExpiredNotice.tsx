import Link from "next/link";

export function SellerExpiredNotice({
  actionHref = "/seller/membership/plan",
}: {
  actionHref?: string;
}) {
  return (
    <div className="seller-expired-notice" role="status">
      <p>
        Your subscription has expired. Your data is still here, and you can reactivate to manage
        Seller Tools again.
      </p>
      <Link href={actionHref} className="btn btn--primary btn--sm">
        Reactivate
      </Link>
    </div>
  );
}
