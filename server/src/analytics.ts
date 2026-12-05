import {PostHog} from "posthog-node";

const key = process.env.POSTHOG_KEY;
const host = process.env.POSTHOG_HOST;

const client = key && host ? new PostHog(key, {host}) : undefined;

export function track(event: string, properties: Record<string, unknown> = {}): void{
    client?.capture({
        distinctId: "signaling-server",
        event,
        properties: {...properties, $process_person_profile: false},
    });
}
export function trackError(error: unknown, properties: Record<string, unknown> = {}): void {
    client?.captureException(error, {distinctId: "signaling-server", properties,});
}
export async function shutdownAnalytics(): Promise<void> {
    await client?.shutdown();
}