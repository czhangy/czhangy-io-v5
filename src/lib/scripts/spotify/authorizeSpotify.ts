import { randomUUID } from 'crypto';
import { readFileSync, writeFileSync } from 'fs';
import { createServer, IncomingMessage, ServerResponse } from 'http';

// Gets a new Spotify refresh token and saves it to .env.local
const authorizeSpotify = (): void => {
    const PORT: number = 8888;
    const REDIRECT_URI: string = `http://127.0.0.1:${PORT}/callback`;
    const ENV_PATH: string = '.env.local';
    const KEY: string = 'SPOTIFY_REFRESH_TOKEN';

    const clientId = process.env.SPOTIFY_CLIENT_ID;
    const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;

    if (!clientId || !clientSecret) {
        console.error(`Missing Spotify client credentials in ${ENV_PATH}`);
        process.exit(1);
    }

    const state: string = randomUUID();

    const saveToken = (token: string): void => {
        const env = readFileSync(ENV_PATH, 'utf8');
        const line = `${KEY}=${token}`;
        const pattern = new RegExp(`^${KEY}=.*$`, 'm');

        writeFileSync(
            ENV_PATH,
            pattern.test(env)
                ? env.replace(pattern, () => line)
                : `${env.trimEnd()}\n${line}\n`
        );
    };

    const exchangeCode = async (code: string): Promise<void> => {
        const basic = Buffer.from(`${clientId}:${clientSecret}`).toString(
            'base64'
        );

        const response = await fetch('https://accounts.spotify.com/api/token', {
            method: 'POST',
            headers: {
                Authorization: `Basic ${basic}`,
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: new URLSearchParams({
                grant_type: 'authorization_code',
                code,
                redirect_uri: REDIRECT_URI,
            }),
        });

        const data = (await response.json()) as {
            refresh_token?: string;
            error?: string;
            error_description?: string;
        };

        if (!data.refresh_token) {
            throw new Error(
                `Token exchange failed: ${data.error_description ?? data.error}`
            );
        }

        saveToken(data.refresh_token);
    };

    const server = createServer(
        async (request: IncomingMessage, response: ServerResponse) => {
            const url = new URL(request.url ?? '/', REDIRECT_URI);

            if (
                url.pathname !== '/callback' ||
                url.searchParams.get('state') !== state
            ) {
                response.writeHead(404).end();
                return;
            }

            let message: string = `Saved ${KEY} to ${ENV_PATH}`;

            try {
                const code = url.searchParams.get('code');
                if (!code) {
                    throw new Error(
                        `Authorization failed: ${url.searchParams.get('error')}`
                    );
                }
                await exchangeCode(code);
                console.log(message);
            } catch (error) {
                message = (error as Error).message;
                console.error(message);
                process.exitCode = 1;
            }

            response
                .writeHead(200, {
                    'Content-Type': 'text/plain',
                    Connection: 'close',
                })
                .end(message);
            server.close();
        }
    );

    server.listen(PORT, '127.0.0.1', () => {
        const query = new URLSearchParams({
            client_id: clientId,
            response_type: 'code',
            redirect_uri: REDIRECT_URI,
            scope: 'user-read-recently-played',
            state,
        });

        console.log(
            `Add ${REDIRECT_URI} as a redirect URI in the Spotify dashboard, then open:\n\nhttps://accounts.spotify.com/authorize?${query}\n`
        );
    });
};

authorizeSpotify();
