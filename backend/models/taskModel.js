import { query } from '../config/database.js';

const SORT_COLUMNS = {
  due_date: 'due_date',
  created_at: 'created_at',
};

const SORT_DIRECTIONS = {
  asc: 'ASC',
  desc: 'DESC',
};

export const taskModel = {
  async findAll({ search, category, priority, status, sortBy = 'created_at', sortOrder = 'desc' } = {}) {
    const conditions = [];
    const params = [];

    if (search) {
      params.push(`%${search}%`);
      const idx = params.length;
      conditions.push(`(title ILIKE $${idx} OR COALESCE(description, '') ILIKE $${idx} OR COALESCE(category, '') ILIKE $${idx})`);
    }

    if (category) {
      params.push(category);
      conditions.push(`category = $${params.length}`);
    }

    if (priority) {
      params.push(priority);
      conditions.push(`priority = $${params.length}`);
    }

    if (status) {
      params.push(status);
      conditions.push(`status = $${params.length}`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const safeSortColumn = SORT_COLUMNS[sortBy] || SORT_COLUMNS.created_at;
    const safeSortDirection = SORT_DIRECTIONS[sortOrder?.toLowerCase()] || SORT_DIRECTIONS.desc;

    const nullsOrdering = safeSortColumn === 'due_date' ? 'NULLS LAST' : '';
    const orderClause = `ORDER BY ${safeSortColumn} ${safeSortDirection} ${nullsOrdering}, created_at DESC`;

    const sql = `
      SELECT id, title, description, category, priority, status, due_date, created_at, updated_at
      FROM tasks
      ${whereClause}
      ${orderClause}
    `;

    const result = await query(sql, params);
    return result.rows;
  },

  async findById(id) {
    const sql = `
      SELECT id, title, description, category, priority, status, due_date, created_at, updated_at
      FROM tasks
      WHERE id = $1
    `;
    const result = await query(sql, [id]);
    return result.rows[0] || null;
  },

  async create({ title, description, category, priority, status, due_date }) {
    const sql = `
      INSERT INTO tasks (title, description, category, priority, status, due_date)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id, title, description, category, priority, status, due_date, created_at, updated_at
    `;
    const params = [
      title,
      description ?? '',
      category || 'General',
      priority || 'Medium',
      status || 'Pending',
      due_date ?? null,
    ];
    const result = await query(sql, params);
    return result.rows[0];
  },

  async update(id, { title, description, category, priority, status, due_date }) {
    const sql = `
      UPDATE tasks
      SET
        title = $1,
        description = $2,
        category = $3,
        priority = $4,
        status = $5,
        due_date = $6,
        updated_at = NOW()
      WHERE id = $7
      RETURNING id, title, description, category, priority, status, due_date, created_at, updated_at
    `;
    const params = [
      title,
      description ?? '',
      category || 'General',
      priority || 'Medium',
      status || 'Pending',
      due_date ?? null,
      id,
    ];
    const result = await query(sql, params);
    return result.rows[0] || null;
  },

  async updateStatus(id, status) {
    const sql = `
      UPDATE tasks
      SET
        status = $1,
        updated_at = NOW()
      WHERE id = $2
      RETURNING id, title, description, category, priority, status, due_date, created_at, updated_at
    `;
    const result = await query(sql, [status, id]);
    return result.rows[0] || null;
  },

  async remove(id) {
    const sql = `
      DELETE FROM tasks
      WHERE id = $1
      RETURNING id, title, description, category, priority, status, due_date, created_at, updated_at
    `;
    const result = await query(sql, [id]);
    return result.rows[0] || null;
  },
};
