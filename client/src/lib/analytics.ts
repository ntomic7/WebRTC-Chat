import posthog from "posthog-js";

const key = import.meta.env.VITE_POSTHOG_KEY;
const host = import.meta.env.VITE_POSTHOG_HOST;

let enabled = false;

if(key && host){
    posthog.init(key, {
        api_host: host,
        defaults: "2026-01-30",
        autocapture: false,
        disable_session_recording: true,
        capture_exceptions: true,
    });
    enabled = true;
}

export function track(event: string, properties?: Record<string, unknown>): void{
    if(enabled) posthog.capture(event, properties);
}

export function trackError(error: unknown, properties?: Record<string, unknown>): void{
    if(enabled) posthog.captureException(error, properties);
}