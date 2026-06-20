// main.ts - Opal Backend for Deno Deploy

Deno.serve(async (req: Request): Promise<Response> => {
    const url = new URL(req.url);
    const path = url.pathname;
    const query = url.searchParams.get('q');

    // CORS headers
    const headers = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Content-Type': 'application/json'
    };

    // Handle preflight
    if (req.method === 'OPTIONS') {
        return new Response(null, { status: 204, headers });
    }

    // Health check
    if (path === '/health') {
        return new Response(JSON.stringify({
            status: 'OK',
            message: '🚀 Opal Backend is running!',
            timestamp: new Date().toISOString()
        }), { headers });
    }

    // Search endpoint
    if (path === '/search' && query) {
        try {
            const response = await fetch('https://api.exa.ai/search', {
                method: 'POST',
                headers: {
                    'x-api-key': 'f38c66db-8052-44a3-8209-ab0342b561c7',
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    query: query,
                    numResults: 10,
                    type: 'auto',
                    contents: {
                        text: true,
                        highlights: true
                    }
                })
            });

            const data = await response.json();

            return new Response(JSON.stringify({
                success: true,
                query: query,
                results: data.results || [],
                count: data.results?.length || 0
            }), { headers });

        } catch (error) {
            return new Response(JSON.stringify({
                success: false,
                error: error.message || 'Unknown error'
            }), {
                status: 500,
                headers
            });
        }
    }

    // Root
    return new Response(JSON.stringify({
        name: 'Opal Backend',
        version: '1.0.0',
        endpoints: {
            search: '/search?q=YOUR_QUERY',
            health: '/health'
        },
        status: 'running'
    }), { headers });
});
