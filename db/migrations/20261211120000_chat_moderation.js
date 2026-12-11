// Chat + moderation schema: global_chat_messages, zone_chat_messages,
// user_blocks, bans. All user references are UUIDs (users.id is uuid).
// 90-day retention handled by cleanup intervals (skips flagged rows).

const up = async (knex) => {
  const messageColumns = (table) => {
    table.bigIncrements('id').primary();
    table.uuid('user_id').notNullable()
      .references('id').inTable('users').onDelete('cascade');
    table.string('body', 280).notNullable();
    table.boolean('flagged').notNullable().defaultTo(false);
    table.timestamp('flagged_at');
    table.uuid('flagged_by').references('id').inTable('users').onDelete('set null');
    table.timestamp('created_at').notNullable().defaultTo(knex.fn.now());
  };

  await knex.schema.createTable('global_chat_messages', (table) => {
    messageColumns(table);
    table.index(['created_at']); // global has no channel filter — newest-N by time
  });

  await knex.schema.createTable('zone_chat_messages', (table) => {
    messageColumns(table);
    table.string('zone', 255).notNullable(); // matches users.zone string for now
    table.index(['zone', 'created_at']);
  });

  await knex.schema.createTable('user_blocks', (table) => {
    table.increments('id').primary();
    table.uuid('blocker_id').notNullable()
      .references('id').inTable('users').onDelete('cascade');
    table.uuid('blocked_id').notNullable()
      .references('id').inTable('users').onDelete('cascade');
    table.string('reason', 280); // optional, free text — doubles as admin signal
    table.timestamp('created_at').notNullable().defaultTo(knex.fn.now());
    table.unique(['blocker_id', 'blocked_id']);
  });

  await knex.schema.createTable('bans', (table) => {
    table.increments('id').primary();
    table.uuid('user_id').notNullable()
      .references('id').inTable('users').onDelete('cascade');
    table.string('reason', 280).notNullable();
    table.uuid('banned_by').references('id').inTable('users').onDelete('set null');
    table.timestamp('banned_at').notNullable().defaultTo(knex.fn.now());
    table.timestamp('expires_at'); // null = permanent
    table.index('user_id');
  });
};

const down = async (knex) => {
  await knex.schema.dropTableIfExists('bans');
  await knex.schema.dropTableIfExists('user_blocks');
  await knex.schema.dropTableIfExists('zone_chat_messages');
  await knex.schema.dropTableIfExists('global_chat_messages');
};

export { up, down };