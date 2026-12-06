const CREDENTIALS_URL = import.meta.env.VITE_TURN_CREDENTIALS_URL;

export async function fetchIceServers(): Promise<RTCIceServer[] | null>{
    if(!CREDENTIALS_URL) return null;

    try{
        const response = await fetch(CREDENTIALS_URL);
        if(!response.ok) return null;
        return await response.json();
    }catch{
        return null;
    }
}