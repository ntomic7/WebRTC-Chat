import {startServer} from "./createServer.js";
import {shutdownAnalytics} from "./analytics.js";

const port = Number(process.env.PORT) || 8080;

startServer(port).then((server) => {
    console.log(`signaling server listening on ws://localhost:${server.port}`);

    async function shutdown() {
        await server.close();
        await shutdownAnalytics();
        process.exit(0);
    }
    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);
});