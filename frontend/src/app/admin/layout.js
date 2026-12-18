import AdminShell from "@/components/layout/AdminShell";

export const metadata = {
  title: "Admin Panel",
};

export default function AdminLayout({ children }) {
  return <AdminShell>{children}</AdminShell>;
}
