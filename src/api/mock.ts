export type BookingPayload = {
  name: string;
  company: string;
  phone: string;
  email: string;
  date: string;
  slot: string;
  party: string;
  interests: string[];
  notes: string;
};

export type ApplicationPayload = {
  company: string;
  contact: string;
  role: string;
  email: string;
  phone: string;
  tier: string;
  fields: string[];
  intro: string;
};

export type SubmitResult = { reference: string };

const LATENCY_MS = 300;

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

let bookingSeq = 1000;
let applicationSeq = 2000;

export async function submitBooking(_payload: BookingPayload): Promise<SubmitResult> {
  await wait(LATENCY_MS);
  bookingSeq += 1;
  return { reference: `BK-2026-${String(bookingSeq).padStart(4, '0')}` };
}

export async function submitApplication(_payload: ApplicationPayload): Promise<SubmitResult> {
  await wait(LATENCY_MS);
  applicationSeq += 1;
  return { reference: `AP-2026-${String(applicationSeq).padStart(4, '0')}` };
}
