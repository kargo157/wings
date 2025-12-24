import { defineConfig } from 'orval';

export default defineConfig({
    wings: {
        input: {
            target: './src/api/docs/openapi.yaml',
        },
        output: {
            mode: 'tags-split',
            target: './src/api/generated/endpoints.ts',
            schemas: './src/api/generated/models',
            client: 'react-query',
            mock: false,
            override: {
                mutator: {
                    path: './src/lib/api-client.ts',
                    name: 'customInstance',
                },
                query: {
                    useQuery: true,
                    useMutation: true,
                    version: 5,
                },
            },
        },
    },
});
