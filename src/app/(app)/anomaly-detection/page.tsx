import { AnomalyForm } from "./anomaly-form";

export default function AnomalyDetectionPage() {
  return (
    <div>
      <h1 className="text-3xl font-bold mb-8 font-headline">Sales Anomaly Detection</h1>
      <AnomalyForm />
    </div>
  );
}
