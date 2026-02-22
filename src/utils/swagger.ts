import swaggerJsdoc from 'swagger-jsdoc';

const options: swaggerJsdoc.Options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Internal Wallet Service API',
            version: '1.0.0',
            description: 'API documentation for the Internal Wallet Service',
        },
        servers: [
            {
                url: 'http://localhost:4000/v1',
                description: 'Development server',
            },
        ],
        components: {
            schemas: {
                Wallet: {
                    type: 'object',
                    properties: {
                        id: { type: 'string', format: 'uuid' },
                        balance: { type: 'number' },
                        type: { type: 'string', enum: ['USER', 'SYSTEM'] },
                        system_name: { type: 'string', nullable: true },
                        asset: {
                            type: 'object',
                            properties: {
                                id: { type: 'number' },
                                code: { type: 'string' },
                                name: { type: 'string' },
                            },
                        },
                    },
                },
                Transaction: {
                    type: 'object',
                    properties: {
                        id: { type: 'string', format: 'uuid' },
                        reference_id: { type: 'string' },
                        type: { type: 'string', enum: ['PURCHASE', 'BONUS', 'SPEND', 'SYSTEM_TRANSFER'] },
                        description: { type: 'string', nullable: true },
                    },
                },
            },
        },
    },
    apis: ['./src/routes/*.ts', './src/controllers/*.ts'], // Path to the API docs
};

export const swaggerSpec = swaggerJsdoc(options);
