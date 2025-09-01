import { Timestamp } from "firebase/firestore";

export type AnyDate = Date | string | Timestamp | null | undefined;

export interface ResourceWrapper {
  id: string; // Firestore document id
  resourceType: string;
  createdTime: AnyDate; // Firestore Timestamp | ISO string | Date
  fetchTime: AnyDate;   // Firestore Timestamp | ISO string | Date
  humanReadableStr?: string;
  aiSummary?: string;
  // ...any other fields from your ResourceWrapper
  [key: string]: unknown;
}

export const toDate = (v: AnyDate): Date | null => {
  if (!v) return null;
  if (v instanceof Date) return v;
  if (typeof v === "string") return new Date(v);
  if (typeof (v as any)?.toDate === "function") return (v as Timestamp).toDate();
  return null;
};