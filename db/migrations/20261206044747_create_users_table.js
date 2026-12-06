
/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
export async function up(knex) {
  await knex.schema.createTable('users', (table) => {
    table.uuid('id').primary().defaultTo(knex.fn.uuid());
    table.string('character_name', 32).notNullable().unique();
    table.string('email', 255).notNullable().unique();
    table.string('password_hash', 255).notNullable();
    table.timestamp('account_created', { useTz: true }).defaultTo(knex.fn.now());
    table.integer('level').notNullable().defaultTo(1);
    table.integer('xp').notNullable().defaultTo(0);
    table.integer('xp_to_level').notNullable().defaultTo(1)
    table.integer('stat_points').notNullable().defaultTo(0);
    table.integer('strength').notNullable().defaultTo(1);
    table.integer('strength_bonus').notNullable().defaultTo(0);
    table.integer('agility').notNullable().defaultTo(1);
    table.integer('agility_bonus').notNullable().defaultTo(0);
    table.integer('toughness').notNullable().defaultTo(1);
    table.integer('toughness_bonus').notNullable().defaultTo(0);
    table.integer('wit').notNullable().defaultTo(1);
    table.integer('wit_bonus').notNullable().defaultTo(0);
    table.integer('hp').notNullable().defaultTo(10);
    table.integer('max_hp').notNullable().defaultTo(10);
    table.integer('armor_value').notNullable().defaultTo(0);
    table.integer('armor_value_bonus').notNullable().defaultTo(0);
    table.integer('attack_power').notNullable().defaultTo(0);
    table.integer('attack_power_bonus').notNullable().defaultTo(0);
    table.integer('energy').notNullable().defaultTo(10);
    table.integer('max_energy').notNullable().defaultTo(10);
    table.timestamp('energy_updated_at', { useTz: true }).defaultTo(knex.fn.now());
    table.string('zone', 255).notNullable().defaultTo('wilderness camp');
    table.integer('caps').notNullable().defaultTo(0);

    table.timestamps(true, true);
  });
}

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
export async function down(knex) {
  await knex.schema.dropTableIfExists('users');
}
