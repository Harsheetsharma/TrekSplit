import { TripDetailDemo } from "@/components/demo/splitwise-app";

export default async function TripPage({ params }: { params: Promise<{ tripId: string }> }) {
  const { tripId } = await params;
  return <TripDetailDemo tripId={tripId} />;
}
