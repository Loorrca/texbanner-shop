import { redirect } from "next/navigation";

/** The back office opens on the quote requests: with no online payment, they are the shop's orders. */
export default function AdminHome() {
  redirect("/admin/quotes");
}
