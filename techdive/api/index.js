import { app } from '@azure/functions';
import { TableClient } from '@azure/data-tables';
import { isValid, totals } from './likes.js';

// 1行が「ある記事に、ある端末が付けたいいね」
const table = TableClient.fromConnectionString(process.env.LIKES_CONNECTION, 'likes');

app.http('total', {
  route: 'likes',
  methods: ['GET'],
  handler: async () => ({ jsonBody: totals(await Array.fromAsync(table.listEntities())), headers: { 'Cache-Control': 'no-store' } }),
});

app.http('like', {
  route: 'likes/{article}/{visitor}',
  methods: ['PUT', 'DELETE'],
  handler: async request => {
    const { article, visitor } = request.params;
    if (!isValid(article, visitor)) return { status: 400 };
    if (request.method === 'PUT') await table.upsertEntity({ partitionKey: article, rowKey: visitor });
    else await table.deleteEntity(article, visitor).catch(error => { if (error.statusCode !== 404) throw error; });
    return { status: 204 };
  },
});
