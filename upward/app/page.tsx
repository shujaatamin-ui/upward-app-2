// app/page.tsx
// Root route — middleware handles the actual redirect,
// but this is a fallback to keep things tidy.
import { redirect } from "next/navigation";

export default function Home() {
  redirect("/dashboard");
}
