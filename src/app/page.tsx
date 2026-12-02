import { redirect } from "next/navigation";

// The team and client views come in build step 2; admin is the way in for now.
export default function Home() {
  redirect("/admin");
}
