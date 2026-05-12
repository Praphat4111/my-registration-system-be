import { AdminRegistrationDetail } from "@/features/admin/components/AdminRegistrationDetail";

export const metadata = {
  title: "Registration detail",
};

export default async function AdminRegistrationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <AdminRegistrationDetail registrationId={id} />;
}
